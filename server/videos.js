import express from 'express';
import multer from 'multer';
import ffmpeg from 'fluent-ffmpeg';
import jwt from 'jsonwebtoken';
import { videoDb, likesDb } from './database.js';
import { authenticateToken, canUpload, isAdmin } from './auth.js';
import { queueConversion, needsConversion, getOriginalFormat, getVideoMimeType } from './converter.js';
import { searchMovie, isOmdbConfigured } from './omdb.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Create upload directories if they don't exist
const uploadDir = join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');
const videoDir = join(uploadDir, 'videos');
const thumbnailDir = join(uploadDir, 'thumbnails');

[uploadDir, videoDir, thumbnailDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configure multer for video uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === 'video') {
            cb(null, videoDir);
        } else if (file.fieldname === 'thumbnail') {
            cb(null, thumbnailDir);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE || '5368709120') // 5GB default
    },
    fileFilter: (req, file, cb) => {
        if (file.fieldname === 'video') {
            const videoTypes = /mp4|mkv|avi|mov|webm|flv/;
            const extname = videoTypes.test(file.originalname.toLowerCase());
            if (extname) {
                return cb(null, true);
            }
            cb(new Error('Only video files are allowed'));
        } else if (file.fieldname === 'thumbnail') {
            const imageTypes = /jpeg|jpg|png|webp/;
            const extname = imageTypes.test(file.originalname.toLowerCase());
            if (extname) {
                return cb(null, true);
            }
            cb(new Error('Only image files are allowed for thumbnails'));
        }
    }
});

// Get all videos
router.get('/', authenticateToken, (req, res) => {
    try {
        const videos = videoDb.getAll();
        res.json(videos);
    } catch (error) {
        console.error('Error fetching videos:', error);
        res.status(500).json({ error: 'Failed to fetch videos' });
    }
});

// Get single video by ID
router.get('/:id', authenticateToken, (req, res) => {
    try {
        const video = videoDb.getById(req.params.id);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }
        res.json(video);
    } catch (error) {
        console.error('Error fetching video:', error);
        res.status(500).json({ error: 'Failed to fetch video' });
    }
});

// Upload video
router.post('/upload', authenticateToken, canUpload, upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
]), async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !req.files.video) {
            return res.status(400).json({ error: 'Title and video file are required' });
        }

        const videoFile = req.files.video[0];
        const thumbnailFile = req.files.thumbnail ? req.files.thumbnail[0] : null;
        const finalVideoFilename = videoFile.filename;
        const finalFileSize = videoFile.size;
        const videoPath = join(videoDir, finalVideoFilename);

        console.log(`📹 Video uploaded: ${finalVideoFilename} (${(finalFileSize / 1024 / 1024).toFixed(2)} MB)`);

        // Auto-generate thumbnail from video
        let thumbnailFilename = null;

        try {
            console.log('📸 Generating thumbnail from video...');
            thumbnailFilename = `thumb-${Date.now()}.jpg`;
            const thumbnailPath = join(thumbnailDir, thumbnailFilename);

            await new Promise((resolve, reject) => {
                ffmpeg(videoPath)
                    .screenshots({
                        timestamps: ['2'],  // Take screenshot at 2 seconds
                        filename: thumbnailFilename,
                        folder: thumbnailDir,
                        size: '?x720'   // Keep aspect ratio, max height 720px
                    })
                    .on('end', () => {
                        console.log('✅ Thumbnail generated successfully');
                        resolve();
                    })
                    .on('error', (err) => {
                        console.error('❌ Thumbnail generation failed:', err.message);
                        reject(err);
                    });
            });
        } catch (thumbError) {
            console.error('Could not generate thumbnail:', thumbError.message);
            // Continue without thumbnail if generation fails
        }

        // Get video duration (simple approach - can be enhanced with ffprobe)
        const duration = null; // TODO: implement video metadata extraction

        // Check if video needs conversion to MP4
        const requiresConversion = needsConversion(finalVideoFilename);
        const originalFormat = requiresConversion ? getOriginalFormat(finalVideoFilename) : null;
        const conversionStatus = requiresConversion ? 'pending' : 'none';

        const result = videoDb.create(
            title,
            description || '',
            finalVideoFilename,
            thumbnailFilename,  // Use auto-generated thumbnail
            req.user.id,
            duration,
            finalFileSize,
            originalFormat,
            conversionStatus
        );

        const videoId = result.lastInsertRowid;

        // Queue background conversion for non-MP4 files
        if (requiresConversion) {
            console.log(`📥 Video ${videoId} queued for background MP4 conversion (original: ${originalFormat})`);
            queueConversion(videoId);
        }

        res.status(201).json({
            message: 'Video uploaded successfully',
            videoId: videoId,
            requiresConversion: requiresConversion,
            originalFormat: originalFormat
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to upload video' });
    }
});

// Stream video - accepts token in header OR query param for video player compatibility
router.get('/stream/:id', (req, res) => {
    try {
        // Get token from header OR query parameter
        const authHeader = req.headers['authorization'];
        const headerToken = authHeader && authHeader.split(' ')[1];
        const token = headerToken || req.query.token;

        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }

        // Verify token
        let user;
        try {
            user = jwt.verify(token, process.env.JWT_SECRET || 'default-secret-change-in-production');
        } catch (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }

        const video = videoDb.getById(req.params.id);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        const videoPath = join(videoDir, video.filename);
        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({ error: 'Video file not found' });
        }

        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        // Get correct MIME type based on actual file extension
        const mimeType = getVideoMimeType(video.filename);

        if (range) {
            // Handle range requests for seeking
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(videoPath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': mimeType,
            };
            res.writeHead(206, head);
            file.pipe(res);
        } else {
            // No range request - send entire file
            const head = {
                'Content-Length': fileSize,
                'Content-Type': mimeType,
            };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }
    } catch (error) {
        console.error('Streaming error:', error);
        res.status(500).json({ error: 'Failed to stream video' });
    }
});

// Delete video (admin only)
router.delete('/:id', authenticateToken, isAdmin, (req, res) => {
    try {
        const result = videoDb.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ error: 'Video not found' });
        }
        res.json({ message: 'Video deleted successfully' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete video' });
    }
});

// Get conversion status for a video
router.get('/:id/conversion-status', authenticateToken, (req, res) => {
    try {
        const status = videoDb.getConversionStatus(req.params.id);
        if (!status) {
            return res.status(404).json({ error: 'Video not found' });
        }
        res.json({
            status: status.conversion_status,
            progress: status.conversion_progress,
            originalFormat: status.original_format
        });
    } catch (error) {
        console.error('Error fetching conversion status:', error);
        res.status(500).json({ error: 'Failed to fetch conversion status' });
    }
});

// Like a video
router.post('/:id/like', authenticateToken, (req, res) => {
    try {
        const videoId = parseInt(req.params.id);
        const userId = req.user.id;

        // Check if video exists
        const video = videoDb.getById(videoId);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Check if user already liked (toggle off)
        const existing = likesDb.getUserReaction(videoId, userId);
        if (existing && existing.is_like === 1) {
            likesDb.removeReaction(videoId, userId);
            const counts = likesDb.getReactionCounts(videoId);
            return res.json({ ...counts, userReaction: null });
        }

        likesDb.setReaction(videoId, userId, true);
        const counts = likesDb.getReactionCounts(videoId);
        res.json({ ...counts, userReaction: 'like' });
    } catch (error) {
        console.error('Like error:', error);
        res.status(500).json({ error: 'Failed to like video' });
    }
});

// Dislike a video
router.post('/:id/dislike', authenticateToken, (req, res) => {
    try {
        const videoId = parseInt(req.params.id);
        const userId = req.user.id;

        const video = videoDb.getById(videoId);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Check if user already disliked (toggle off)
        const existing = likesDb.getUserReaction(videoId, userId);
        if (existing && existing.is_like === 0) {
            likesDb.removeReaction(videoId, userId);
            const counts = likesDb.getReactionCounts(videoId);
            return res.json({ ...counts, userReaction: null });
        }

        likesDb.setReaction(videoId, userId, false);
        const counts = likesDb.getReactionCounts(videoId);
        res.json({ ...counts, userReaction: 'dislike' });
    } catch (error) {
        console.error('Dislike error:', error);
        res.status(500).json({ error: 'Failed to dislike video' });
    }
});

// Get reaction counts for a video
router.get('/:id/reactions', authenticateToken, (req, res) => {
    try {
        const videoId = parseInt(req.params.id);
        const userId = req.user.id;

        const counts = likesDb.getReactionCounts(videoId);
        const userReaction = likesDb.getUserReaction(videoId, userId);

        res.json({
            ...counts,
            userReaction: userReaction ? (userReaction.is_like === 1 ? 'like' : 'dislike') : null
        });
    } catch (error) {
        console.error('Reactions error:', error);
        res.status(500).json({ error: 'Failed to get reactions' });
    }
});

// Fetch IMDB data for a video
router.post('/:id/fetch-imdb', authenticateToken, async (req, res) => {
    try {
        const videoId = parseInt(req.params.id);
        const video = videoDb.getById(videoId);

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        if (!isOmdbConfigured()) {
            return res.status(400).json({ error: 'OMDB API not configured. Set OMDB_API_KEY in .env' });
        }

        const imdbData = await searchMovie(video.title);

        if (!imdbData) {
            return res.status(404).json({ error: 'No IMDB match found for this title' });
        }

        videoDb.updateImdbData(videoId, imdbData);

        res.json({
            message: 'IMDB data fetched successfully',
            imdb: imdbData
        });
    } catch (error) {
        console.error('IMDB fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch IMDB data' });
    }
});

export default router;
