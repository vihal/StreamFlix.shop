# StreamFlix Development Documentation

A complete record of all development work, configurations, and changes made to the StreamFlix streaming application.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Development Timeline](#development-timeline)
4. [Feature Implementations](#feature-implementations)
5. [Database Schema](#database-schema)
6. [API Endpoints](#api-endpoints)
7. [File Structure](#file-structure)
8. [Configuration Files](#configuration-files)
9. [Deployment Setup](#deployment-setup)
10. [Changelog](#changelog)

---

## 🎬 Project Overview

**StreamFlix** is a Netflix-like streaming application that allows users to upload, manage, and stream video content. It features user authentication, video transcoding, and a beautiful Netflix-style UI.

### Live URL
- **Production**: https://streamflix.shop
- **Local**: http://localhost:3000

### Default Credentials
- **Username**: `admin`
- **Password**: `admin123`
- ⚠️ **CHANGE THIS PASSWORD IMMEDIATELY AFTER FIRST LOGIN**

---

## 🛠️ Technology Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime environment |
| Express.js | 4.x | Web framework |
| SQLite | 3.x | Database (better-sqlite3) |
| FFmpeg | - | Video processing & conversion |
| JWT | - | Authentication tokens |
| bcryptjs | - | Password hashing |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI framework |
| Vite | 5.x | Build tool |
| React Router | 6.x | Client-side routing |
| Vanilla CSS | - | Styling (Netflix-inspired) |

### Infrastructure
| Technology | Purpose |
|------------|---------|
| Cloudflare Tunnel | Expose local server to internet |
| systemd | Service management & auto-restart |
| Prometheus | Metrics collection |
| Grafana | Metrics visualization |

---

## 📅 Development Timeline

### Phase 1: Initial Setup
- Base application with Express + React
- User authentication (JWT)
- Video upload functionality
- Basic video streaming

### Phase 2: Video Processing (December 2024)
- Background video conversion (any format → MP4)
- Thumbnail generation from videos
- Conversion progress tracking
- Queue-based processing

### Phase 3: Enhanced UI (December 2024)
- Netflix-style video cards
- Like/Dislike functionality
- IMDB ratings integration (OMDB API)
- Hover animations & glassmorphism effects

### Phase 4: Production Deployment (December 2024)
- Cloudflare Tunnel setup
- Domain configuration (streamflix.shop)
- systemd services for auto-restart
- CPU throttling for video conversion

---

## 🚀 Feature Implementations

### 1. Background Video Conversion

**Purpose**: Convert non-MP4 videos to MP4 format in the background for browser compatibility.

**Files Modified**:
- `server/database.js` - Added conversion tracking columns
- `server/converter.js` - New module for FFmpeg processing
- `server/videos.js` - Upload endpoint integration
- `server/server.js` - Worker startup

**How It Works**:
1. User uploads any video format (MKV, AVI, MOV, etc.)
2. Video is immediately playable (if browser supports it)
3. System queues video for background conversion
4. FFmpeg converts to MP4 with H.264/AAC
5. Original file is replaced with MP4 version
6. Progress tracked in database (0-100%)

**Database Columns Added**:
```sql
original_filename TEXT,
original_format TEXT,
conversion_status TEXT DEFAULT 'none',  -- none, pending, converting, completed, failed
conversion_progress INTEGER DEFAULT 0
```

**CPU Throttling** (added later):
- Limited to 2 CPU threads
- Uses "slow" preset (less CPU intensive)

---

### 2. Enhanced Video Cards (Netflix-Style UI)

**Purpose**: Beautiful, interactive video cards with movie information and social features.

**Files Created/Modified**:
- `src/components/VideoCard.jsx` - Complete redesign
- `src/components/VideoCard.css` - New premium styles
- `src/index.css` - Updated grid layout

**Features**:
- Thumbnail with gradient overlay
- IMDB rating badge (gold star)
- Like/Dislike buttons with counts
- Conversion status indicator
- Hover animations (scale, glassmorphism)
- Movie genre and year display
- Description on hover

---

### 3. Like/Dislike System

**Purpose**: Allow users to react to videos.

**Files Modified**:
- `server/database.js` - Added video_likes table and functions
- `server/videos.js` - API endpoints for reactions

**Database Table**:
```sql
CREATE TABLE video_likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  is_like INTEGER NOT NULL,  -- 1 = like, 0 = dislike
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(video_id, user_id)
)
```

**API Endpoints**:
- `POST /api/videos/:id/like` - Like a video (toggle)
- `POST /api/videos/:id/dislike` - Dislike a video (toggle)
- `GET /api/videos/:id/reactions` - Get counts and user's reaction

---

### 4. IMDB Integration

**Purpose**: Fetch movie ratings and information from IMDB via OMDB API.

**Files Created**:
- `server/omdb.js` - OMDB API integration module

**Database Columns Added**:
```sql
imdb_id TEXT,
imdb_rating TEXT,
imdb_year TEXT,
imdb_genre TEXT,
imdb_plot TEXT,
imdb_poster TEXT
```

**API Endpoint**:
- `POST /api/videos/:id/fetch-imdb` - Fetch IMDB data for a video

**Setup Required**:
1. Get free API key from http://www.omdbapi.com/apikey.aspx
2. Add to `.env`: `OMDB_API_KEY=your_key`

---

### 5. Cloudflare Tunnel Deployment

**Purpose**: Expose local server to internet via custom domain.

**Configuration**:
- Tunnel Name: `streamflix`
- Tunnel ID: `e846194a-c456-4ea9-a83a-9b150f6357e6`
- Domain: `streamflix.shop`

**Files Created**:
- `~/.cloudflared/config.yml` - Tunnel configuration
- `~/.cloudflared/cert.pem` - Cloudflare certificate
- `~/.cloudflared/*.json` - Tunnel credentials

**Config File** (`~/.cloudflared/config.yml`):
```yaml
tunnel: e846194a-c456-4ea9-a83a-9b150f6357e6
credentials-file: /home/xavier/.cloudflared/e846194a-c456-4ea9-a83a-9b150f6357e6.json

ingress:
  - hostname: streamflix.shop
    service: http://localhost:3000
  - service: http_status:404
```

**DNS Configuration**:
- Nameservers: `everton.ns.cloudflare.com`, `mallory.ns.cloudflare.com`
- CNAME: `streamflix.shop` → Cloudflare Tunnel

---

### 6. Auto-Start Services (systemd)

**Purpose**: Automatically start services on boot and restart on crash.

**Service Files Created**:

**StreamFlix Server** (`/etc/systemd/system/streamflix.service`):
```ini
[Unit]
Description=StreamFlix Streaming Server
After=network.target

[Service]
Type=simple
User=xavier
WorkingDirectory=/home/xavier/Desktop/Netflix
Environment=NODE_ENV=production
ExecStart=/usr/bin/node server/server.js
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

**Cloudflare Tunnel** (`/etc/systemd/system/streamflix-tunnel.service`):
```ini
[Unit]
Description=StreamFlix Cloudflare Tunnel
After=network-online.target streamflix.service
Wants=network-online.target

[Service]
Type=simple
User=xavier
ExecStart=/usr/bin/cloudflared tunnel run streamflix
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

**Commands**:
```bash
# Enable services
sudo systemctl enable streamflix streamflix-tunnel

# Start services
sudo systemctl start streamflix streamflix-tunnel

# Check status
sudo systemctl status streamflix streamflix-tunnel

# View logs
sudo journalctl -u streamflix -f
```

---

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',  -- admin, uploader, viewer
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Videos Table
```sql
CREATE TABLE videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  filename TEXT NOT NULL,
  thumbnail TEXT,
  uploader_id INTEGER NOT NULL,
  upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  duration INTEGER,
  file_size INTEGER,
  -- Conversion tracking
  original_filename TEXT,
  original_format TEXT,
  conversion_status TEXT DEFAULT 'none',
  conversion_progress INTEGER DEFAULT 0,
  -- IMDB data
  imdb_id TEXT,
  imdb_rating TEXT,
  imdb_year TEXT,
  imdb_genre TEXT,
  imdb_plot TEXT,
  imdb_poster TEXT,
  FOREIGN KEY (uploader_id) REFERENCES users(id)
)
```

### Video Likes Table
```sql
CREATE TABLE video_likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  is_like INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(video_id, user_id),
  FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/register` | User registration |
| GET | `/api/auth/me` | Get current user |

### Videos
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/videos` | List all videos |
| GET | `/api/videos/:id` | Get video details |
| POST | `/api/videos/upload` | Upload new video |
| DELETE | `/api/videos/:id` | Delete video |
| GET | `/api/videos/stream/:id` | Stream video |
| GET | `/api/videos/:id/conversion-status` | Get conversion progress |
| POST | `/api/videos/:id/like` | Like video |
| POST | `/api/videos/:id/dislike` | Dislike video |
| GET | `/api/videos/:id/reactions` | Get like/dislike counts |
| POST | `/api/videos/:id/fetch-imdb` | Fetch IMDB data |

### Metrics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/metrics` | Prometheus metrics |

---

## 📁 File Structure

```
/home/xavier/Desktop/Netflix/
├── server/
│   ├── server.js          # Main server entry point
│   ├── database.js        # SQLite database & models
│   ├── auth.js            # Authentication middleware
│   ├── videos.js          # Video routes & API
│   ├── converter.js       # Background video conversion
│   ├── omdb.js            # IMDB API integration
│   ├── metrics.js         # Prometheus metrics
│   └── database.sqlite    # SQLite database file
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── VideoCard.jsx  # Netflix-style video card
│   │   └── VideoCard.css
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Upload.jsx
│   │   └── VideoPlayer.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css          # Global styles
├── uploads/
│   ├── videos/            # Uploaded video files
│   └── thumbnails/        # Generated thumbnails
├── dist/                  # Production build
├── package.json
├── vite.config.js
├── SERVER_GUIDE.md        # Server management guide
├── DEVELOPMENT_LOG.md     # This file
├── start-streamflix.sh    # Startup script
└── stop-streamflix.sh     # Stop script
```

---

## ⚙️ Configuration Files

### Environment Variables (`.env`)
```env
# Server
PORT=3000
NODE_ENV=production
JWT_SECRET=your-secret-key

# File uploads
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10737418240  # 10GB

# Database
DB_PATH=./server/database.sqlite

# OMDB API (optional)
OMDB_API_KEY=your-omdb-api-key
```

### Vite Config (`vite.config.js`)
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/thumbnails': 'http://localhost:3000',
      '/videos': 'http://localhost:3000'
    }
  }
})
```

---

## 🚀 Deployment Setup

### Prerequisites
- Node.js 18+
- FFmpeg installed (`sudo apt install ffmpeg`)
- Cloudflared installed

### Production Build
```bash
cd /home/xavier/Desktop/Netflix
npm install
npm run build
```

### Start Services
```bash
sudo systemctl start streamflix streamflix-tunnel
```

### Check Status
```bash
sudo systemctl status streamflix streamflix-tunnel
```

### View Logs
```bash
sudo journalctl -u streamflix -f
sudo journalctl -u streamflix-tunnel -f
```

---

## 📝 Changelog

### December 7, 2024

#### Video Conversion CPU Throttling
- Limited FFmpeg to 2 CPU threads
- Changed preset from "medium" to "slow"
- Prevents 100% CPU usage during conversions

#### Auto-Start Services
- Created systemd service for StreamFlix server
- Created systemd service for Cloudflare tunnel
- Services auto-start on boot
- Services auto-restart on crash

#### Cloudflare Tunnel Deployment
- Created tunnel: `streamflix`
- Configured DNS for `streamflix.shop`
- Domain transfer to Cloudflare nameservers

#### Enhanced Video Card UI
- Netflix-style card design
- Like/Dislike buttons with counts
- IMDB rating badges
- Conversion status indicators
- Hover animations

#### Like/Dislike System
- New `video_likes` table
- Per-user reactions
- Toggle functionality
- API endpoints

#### IMDB Integration
- OMDB API module (`omdb.js`)
- IMDB fields in database
- Fetch IMDB data endpoint

#### Background Video Conversion
- Automatic conversion to MP4
- Queue-based processing
- Progress tracking
- Atomic file replacement

---

## 🔮 Future Enhancements

Add future changes here:

### Planned Features
- [ ] User profile pages
- [ ] Video categories/genres
- [ ] Search functionality
- [ ] Watch history
- [ ] Multiple video quality options
- [ ] Subtitle support
- [ ] Admin dashboard

### Infrastructure
- [ ] PostgreSQL migration (for scalability)
- [ ] S3 storage for videos
- [ ] CDN integration
- [ ] Docker containerization
- [ ] Kubernetes deployment

---

## 📞 Support

For issues or questions:
1. Check `SERVER_GUIDE.md` for common commands
2. View logs: `sudo journalctl -u streamflix -n 100`
3. Check service status: `sudo systemctl status streamflix`

---

*Last Updated: December 7, 2024*
