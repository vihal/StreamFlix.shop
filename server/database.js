import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = process.env.DB_PATH || join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
const createTables = () => {
    // Users table
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Videos table
    db.exec(`
    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      filename TEXT NOT NULL,
      thumbnail TEXT,
      uploader_id INTEGER NOT NULL,
      upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      duration INTEGER,
      file_size INTEGER,
      original_filename TEXT,
      original_format TEXT,
      conversion_status TEXT DEFAULT 'none',
      conversion_progress INTEGER DEFAULT 0,
      imdb_id TEXT,
      imdb_rating TEXT,
      imdb_year TEXT,
      imdb_genre TEXT,
      imdb_plot TEXT,
      imdb_poster TEXT,
      FOREIGN KEY (uploader_id) REFERENCES users(id)
    )
  `);

    // Video likes table
    db.exec(`
    CREATE TABLE IF NOT EXISTS video_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      is_like INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(video_id, user_id),
      FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

    // Add conversion columns to existing tables (migration for existing databases)
    const tableInfo = db.prepare("PRAGMA table_info(videos)").all();
    const columnNames = tableInfo.map(col => col.name);

    if (!columnNames.includes('original_filename')) {
        db.exec('ALTER TABLE videos ADD COLUMN original_filename TEXT');
    }
    if (!columnNames.includes('original_format')) {
        db.exec('ALTER TABLE videos ADD COLUMN original_format TEXT');
    }
    if (!columnNames.includes('conversion_status')) {
        db.exec("ALTER TABLE videos ADD COLUMN conversion_status TEXT DEFAULT 'none'");
    }
    if (!columnNames.includes('conversion_progress')) {
        db.exec('ALTER TABLE videos ADD COLUMN conversion_progress INTEGER DEFAULT 0');
    }
    // Add IMDB columns
    if (!columnNames.includes('imdb_id')) {
        db.exec('ALTER TABLE videos ADD COLUMN imdb_id TEXT');
    }
    if (!columnNames.includes('imdb_rating')) {
        db.exec('ALTER TABLE videos ADD COLUMN imdb_rating TEXT');
    }
    if (!columnNames.includes('imdb_year')) {
        db.exec('ALTER TABLE videos ADD COLUMN imdb_year TEXT');
    }
    if (!columnNames.includes('imdb_genre')) {
        db.exec('ALTER TABLE videos ADD COLUMN imdb_genre TEXT');
    }
    if (!columnNames.includes('imdb_plot')) {
        db.exec('ALTER TABLE videos ADD COLUMN imdb_plot TEXT');
    }
    if (!columnNames.includes('imdb_poster')) {
        db.exec('ALTER TABLE videos ADD COLUMN imdb_poster TEXT');
    }

    console.log('✅ Database tables created successfully');
};

// Initialize admin user if doesn't exist
const initializeAdmin = () => {
    const admin = db.prepare('SELECT * FROM users WHERE username = ?').get('admin');

    if (!admin) {
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run(
            'admin',
            hashedPassword,
            'admin'
        );
        console.log('✅ Admin user created (username: admin, password: admin123)');
        console.log('⚠️  IMPORTANT: Change the admin password after first login!');
    }
};

// Initialize guest user if doesn't exist (public access, can view & upload, cannot delete)
const initializeGuest = () => {
    const guest = db.prepare('SELECT * FROM users WHERE username = ?').get('guest');

    if (!guest) {
        const hashedPassword = bcrypt.hashSync('guest123', 10);
        db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run(
            'guest',
            hashedPassword,
            'viewer'  // viewer role = no delete permission
        );
        console.log('✅ Guest user created (username: guest, password: guest123)');
    }
};

// User operations
export const userDb = {
    create: (username, password, role = 'viewer') => {
        const hashedPassword = bcrypt.hashSync(password, 10);
        return db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run(
            username,
            hashedPassword,
            role
        );
    },

    findByUsername: (username) => {
        return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    },

    findById: (id) => {
        return db.prepare('SELECT id, username, role, created_at FROM users WHERE id = ?').get(id);
    },

    getAll: () => {
        return db.prepare('SELECT id, username, role, created_at FROM users').all();
    },

    updateRole: (id, role) => {
        return db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    },

    delete: (id) => {
        return db.prepare('DELETE FROM users WHERE id = ?').run(id);
    }
};

// Video operations
export const videoDb = {
    create: (title, description, filename, thumbnail, uploaderId, duration, fileSize, originalFormat = null, conversionStatus = 'none') => {
        return db.prepare(
            'INSERT INTO videos (title, description, filename, thumbnail, uploader_id, duration, file_size, original_filename, original_format, conversion_status, conversion_progress) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(title, description, filename, thumbnail, uploaderId, duration, fileSize, filename, originalFormat, conversionStatus, 0);
    },

    getAll: () => {
        return db.prepare(`
      SELECT v.*, u.username as uploader_name 
      FROM videos v 
      JOIN users u ON v.uploader_id = u.id 
      ORDER BY v.upload_date DESC
    `).all();
    },

    getById: (id) => {
        return db.prepare(`
      SELECT v.*, u.username as uploader_name 
      FROM videos v 
      JOIN users u ON v.uploader_id = u.id 
      WHERE v.id = ?
    `).get(id);
    },

    delete: (id) => {
        const video = db.prepare('SELECT filename, thumbnail, original_filename FROM videos WHERE id = ?').get(id);
        if (video) {
            // Delete video file
            const videoPath = join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', 'videos', video.filename);
            if (fs.existsSync(videoPath)) {
                fs.unlinkSync(videoPath);
            }

            // Delete original file if different from current
            if (video.original_filename && video.original_filename !== video.filename) {
                const originalPath = join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', 'videos', video.original_filename);
                if (fs.existsSync(originalPath)) {
                    fs.unlinkSync(originalPath);
                }
            }

            // Delete thumbnail if exists
            if (video.thumbnail) {
                const thumbPath = join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', 'thumbnails', video.thumbnail);
                if (fs.existsSync(thumbPath)) {
                    fs.unlinkSync(thumbPath);
                }
            }

            // Delete from database
            return db.prepare('DELETE FROM videos WHERE id = ?').run(id);
        }
        return null;
    },

    updateThumbnail: (id, thumbnail) => {
        return db.prepare('UPDATE videos SET thumbnail = ? WHERE id = ?').run(thumbnail, id);
    },

    // Conversion-related functions
    updateConversionStatus: (id, status, progress = null) => {
        if (progress !== null) {
            return db.prepare('UPDATE videos SET conversion_status = ?, conversion_progress = ? WHERE id = ?').run(status, progress, id);
        }
        return db.prepare('UPDATE videos SET conversion_status = ? WHERE id = ?').run(status, id);
    },

    updateConversionProgress: (id, progress) => {
        return db.prepare('UPDATE videos SET conversion_progress = ? WHERE id = ?').run(progress, id);
    },

    getVideosNeedingConversion: () => {
        return db.prepare(`
      SELECT * FROM videos 
      WHERE conversion_status IN ('pending', 'converting')
      ORDER BY upload_date ASC
    `).all();
    },

    updateFilenameAfterConversion: (id, newFilename, newFileSize) => {
        return db.prepare(
            'UPDATE videos SET filename = ?, file_size = ?, conversion_status = ?, conversion_progress = ? WHERE id = ?'
        ).run(newFilename, newFileSize, 'completed', 100, id);
    },

    getConversionStatus: (id) => {
        return db.prepare('SELECT conversion_status, conversion_progress, original_format FROM videos WHERE id = ?').get(id);
    },

    // IMDB-related functions
    updateImdbData: (id, imdbData) => {
        return db.prepare(
            'UPDATE videos SET imdb_id = ?, imdb_rating = ?, imdb_year = ?, imdb_genre = ?, imdb_plot = ?, imdb_poster = ? WHERE id = ?'
        ).run(imdbData.imdbId, imdbData.rating, imdbData.year, imdbData.genre, imdbData.plot, imdbData.poster, id);
    }
};

// Video likes operations
export const likesDb = {
    // Add or update a like/dislike
    setReaction: (videoId, userId, isLike) => {
        return db.prepare(`
            INSERT INTO video_likes (video_id, user_id, is_like) VALUES (?, ?, ?)
            ON CONFLICT(video_id, user_id) DO UPDATE SET is_like = ?, created_at = CURRENT_TIMESTAMP
        `).run(videoId, userId, isLike ? 1 : 0, isLike ? 1 : 0);
    },

    // Remove a reaction
    removeReaction: (videoId, userId) => {
        return db.prepare('DELETE FROM video_likes WHERE video_id = ? AND user_id = ?').run(videoId, userId);
    },

    // Get user's reaction for a video
    getUserReaction: (videoId, userId) => {
        return db.prepare('SELECT is_like FROM video_likes WHERE video_id = ? AND user_id = ?').get(videoId, userId);
    },

    // Get like/dislike counts for a video
    getReactionCounts: (videoId) => {
        const likes = db.prepare('SELECT COUNT(*) as count FROM video_likes WHERE video_id = ? AND is_like = 1').get(videoId);
        const dislikes = db.prepare('SELECT COUNT(*) as count FROM video_likes WHERE video_id = ? AND is_like = 0').get(videoId);
        return {
            likes: likes?.count || 0,
            dislikes: dislikes?.count || 0
        };
    },

    // Get reaction counts for multiple videos
    getReactionCountsForVideos: (videoIds) => {
        if (!videoIds || videoIds.length === 0) return {};
        const placeholders = videoIds.map(() => '?').join(',');
        const results = db.prepare(`
            SELECT video_id, is_like, COUNT(*) as count 
            FROM video_likes 
            WHERE video_id IN (${placeholders})
            GROUP BY video_id, is_like
        `).all(...videoIds);

        const counts = {};
        videoIds.forEach(id => {
            counts[id] = { likes: 0, dislikes: 0 };
        });
        results.forEach(row => {
            if (row.is_like === 1) {
                counts[row.video_id].likes = row.count;
            } else {
                counts[row.video_id].dislikes = row.count;
            }
        });
        return counts;
    }
};

// Initialize database
createTables();
initializeAdmin();
initializeGuest();

export default db;
