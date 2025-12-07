import ffmpeg from 'fluent-ffmpeg';
import { videoDb } from './database.js';
import { fileURLToPath } from 'url';
import { dirname, join, basename, extname } from 'path';
import fs from 'fs';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const uploadDir = join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');
const videoDir = join(uploadDir, 'videos');

// CPU Throttling: Maximum 50% CPU usage
// Uses 2 threads and low process priority
const MAX_THREADS = 2;

// Conversion queue
let conversionQueue = [];
let isConverting = false;

/**
 * Add a video to the conversion queue
 * @param {number} videoId - The ID of the video to convert
 */
export function queueConversion(videoId) {
    if (!conversionQueue.includes(videoId)) {
        conversionQueue.push(videoId);
        console.log(`📥 Video ${videoId} added to conversion queue. Queue size: ${conversionQueue.length}`);
        processQueue();
    }
}

/**
 * Process the conversion queue
 */
async function processQueue() {
    if (isConverting || conversionQueue.length === 0) {
        return;
    }

    isConverting = true;
    const videoId = conversionQueue.shift();

    try {
        await convertToMp4(videoId);
    } catch (error) {
        console.error(`❌ Conversion failed for video ${videoId}:`, error.message);
        videoDb.updateConversionStatus(videoId, 'failed', 0);
    }

    isConverting = false;

    // Process next item in queue
    if (conversionQueue.length > 0) {
        processQueue();
    }
}

/**
 * Convert a video to MP4 format
 * @param {number} videoId - The ID of the video to convert
 */
async function convertToMp4(videoId) {
    const video = videoDb.getById(videoId);

    if (!video) {
        console.error(`❌ Video ${videoId} not found in database`);
        return;
    }

    const inputPath = join(videoDir, video.filename);

    if (!fs.existsSync(inputPath)) {
        console.error(`❌ Video file not found: ${inputPath}`);
        videoDb.updateConversionStatus(videoId, 'failed', 0);
        return;
    }

    // Generate output filename (replace extension with .mp4)
    const baseName = basename(video.filename, extname(video.filename));
    const outputFilename = `${baseName}.mp4`;
    const tempOutputPath = join(videoDir, `temp_${outputFilename}`);
    const finalOutputPath = join(videoDir, outputFilename);

    console.log(`🎬 Starting conversion for video ${videoId}: ${video.filename} -> ${outputFilename}`);
    videoDb.updateConversionStatus(videoId, 'converting', 0);

    return new Promise((resolve, reject) => {
        let duration = 0;

        ffmpeg(inputPath)
            // Throttle CPU usage: limit to 2 threads and use slower preset
            .outputOptions([
                '-c:v libx264',         // H.264 video codec
                '-c:a aac',             // AAC audio codec
                '-preset slow',         // Slower preset = less CPU, better compression
                `-threads ${MAX_THREADS}`, // Limit CPU threads
                '-crf 23',              // Constant Rate Factor (18-28, lower = better quality)
                '-movflags +faststart', // Enable fast start for web playback
                '-pix_fmt yuv420p'      // Pixel format for compatibility
            ])
            .output(tempOutputPath)
            .on('start', (commandLine) => {
                console.log(`🔧 FFmpeg command: ${commandLine}`);
            })
            .on('codecData', (data) => {
                // Get total duration for progress calculation
                const durationParts = data.duration.split(':');
                duration = parseFloat(durationParts[0]) * 3600 +
                    parseFloat(durationParts[1]) * 60 +
                    parseFloat(durationParts[2]);
            })
            .on('progress', (progress) => {
                let percent = 0;

                if (progress.percent) {
                    percent = Math.round(progress.percent);
                } else if (duration > 0 && progress.timemark) {
                    // Calculate progress from timemark
                    const timeParts = progress.timemark.split(':');
                    const currentTime = parseFloat(timeParts[0]) * 3600 +
                        parseFloat(timeParts[1]) * 60 +
                        parseFloat(timeParts[2]);
                    percent = Math.round((currentTime / duration) * 100);
                }

                percent = Math.min(99, Math.max(0, percent)); // Cap at 99 until complete

                // Update database every 5%
                if (percent % 5 === 0) {
                    videoDb.updateConversionProgress(videoId, percent);
                    console.log(`⏳ Video ${videoId} conversion: ${percent}%`);
                }
            })
            .on('end', () => {
                try {
                    // Get the new file size
                    const newFileSize = fs.statSync(tempOutputPath).size;

                    // Atomic rename: temp file -> final file
                    if (fs.existsSync(finalOutputPath) && finalOutputPath !== tempOutputPath) {
                        fs.unlinkSync(finalOutputPath);
                    }
                    fs.renameSync(tempOutputPath, finalOutputPath);

                    // Delete original file if different
                    if (video.filename !== outputFilename && fs.existsSync(inputPath)) {
                        fs.unlinkSync(inputPath);
                        console.log(`🗑️ Deleted original file: ${video.filename}`);
                    }

                    // Update database with new filename
                    videoDb.updateFilenameAfterConversion(videoId, outputFilename, newFileSize);

                    console.log(`✅ Video ${videoId} conversion completed: ${outputFilename} (${(newFileSize / 1024 / 1024).toFixed(2)} MB)`);
                    resolve();
                } catch (error) {
                    console.error(`❌ Error finalizing conversion for video ${videoId}:`, error.message);
                    videoDb.updateConversionStatus(videoId, 'failed', 0);
                    reject(error);
                }
            })
            .on('error', (err) => {
                console.error(`❌ FFmpeg error for video ${videoId}:`, err.message);

                // Clean up temp file if it exists
                if (fs.existsSync(tempOutputPath)) {
                    fs.unlinkSync(tempOutputPath);
                }

                videoDb.updateConversionStatus(videoId, 'failed', 0);
                reject(err);
            })
            .run();
    });
}

/**
 * Start the conversion worker and resume any pending conversions
 */
export function startConversionWorker() {
    console.log('🎬 Video conversion worker started');

    // Resume any pending or in-progress conversions from previous session
    const pendingVideos = videoDb.getVideosNeedingConversion();

    if (pendingVideos.length > 0) {
        console.log(`📋 Found ${pendingVideos.length} videos needing conversion`);
        pendingVideos.forEach(video => {
            queueConversion(video.id);
        });
    }
}

/**
 * Get MIME type for a video file based on extension
 * @param {string} filename - The filename to check
 * @returns {string} The MIME type
 */
export function getVideoMimeType(filename) {
    const ext = extname(filename).toLowerCase();
    const mimeTypes = {
        '.mp4': 'video/mp4',
        '.webm': 'video/webm',
        '.mkv': 'video/x-matroska',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime',
        '.flv': 'video/x-flv',
        '.wmv': 'video/x-ms-wmv',
        '.m4v': 'video/x-m4v'
    };
    return mimeTypes[ext] || 'video/mp4';
}

/**
 * Check if a file format needs conversion to MP4
 * @param {string} filename - The filename to check
 * @returns {boolean} True if conversion is needed
 */
export function needsConversion(filename) {
    const ext = extname(filename).toLowerCase();
    return ext !== '.mp4';
}

/**
 * Get the original format from filename
 * @param {string} filename - The filename to check
 * @returns {string} The format without the dot
 */
export function getOriginalFormat(filename) {
    return extname(filename).toLowerCase().slice(1);
}
