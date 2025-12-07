# StreamFlix - Netflix-Like Video Streaming App

A self-hosted video streaming platform for sharing videos with friends, featuring a beautiful Netflix-inspired interface.

## ✨ Features

- 🎬 **Video Streaming**: Upload and stream videos with smooth playback
- 🔐 **User Authentication**: Secure JWT-based authentication
- 👥 **Role-Based Permissions**: Admin, Uploader, and Viewer roles
- 📱 **Mobile-Friendly**: Responsive PWA design works on all devices
- 🎨 **Beautiful UI**: Netflix-inspired dark theme with smooth animations
- 🚀 **Self-Hosted**: Free deployment on your local PC
- 📤 **Easy Upload**: Drag-and-drop video upload with progress tracking
- 🖼️ **Thumbnails**: Custom thumbnail support for videos

## 🛠️ Tech Stack

### Backend
- Node.js & Express.js
- SQLite database
- JWT authentication
- Multer for file uploads

### Frontend
- React 18
- React Router
- Vite
- Modern CSS with custom properties

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Modern web browser

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

The `.env` file has been created with default settings. **Important**: Change the JWT_SECRET to a random string:

```env
JWT_SECRET=your-random-secret-here
```

### 3. Start the Application

**Development Mode** (runs both frontend and backend):
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3000`
- Frontend dev server on `http://localhost:5173`

**Production Mode**:
```bash
# Build frontend
npm run build

# Start server
npm start
```

### 4. Access the Application

Open your browser and navigate to:
- Development: `http://localhost:5173`
- Production: `http://localhost:3000`

## 📱 Accessing from Mobile Devices

To access the app from your phone or other devices on the same network:

1. Start the server with `npm run dev` or `npm start`
2. The server will display network URLs like:
   ```
   On Your Network:
                     http://192.168.1.X:3000
   ```
3. Open that URL on your mobile device's browser
4. For best experience, add to home screen (PWA feature)

## 👤 Default Credentials

After first startup, an admin account is automatically created:

```
Username: admin
Password: admin123
```

⚠️ **IMPORTANT**: Change this password immediately after first login!

## 🎭 User Roles

1. **Admin**
   - Upload videos
   - Delete any video
   - Manage all content
   - Create new users

2. **Uploader**
   - Upload videos
   - View all videos

3. **Viewer**
   - View and watch all videos
   - Cannot upload

## 📁 Project Structure

```
Netflix/
├── server/
│   ├── server.js          # Express server
│   ├── database.js        # SQLite database setup
│   ├── auth.js           # Authentication routes
│   └── videos.js         # Video management routes
├── src/
│   ├── components/       # React components
│   ├── pages/           # Page components
│   ├── App.jsx          # Main app component
│   └── main.jsx         # React entry point
├── uploads/             # Video storage (auto-created)
│   ├── videos/
│   └── thumbnails/
├── package.json
└── vite.config.js
```

## 🎥 How to Use

### For Admins/Uploaders:

1. **Login** with your credentials
2. Click **Upload** in the navigation
3. Fill in video details:
   - Title (required)
   - Description (optional)
   - Select video file
   - Select thumbnail image (optional)
4. Click **Upload Video**
5. Wait for upload to complete

### For All Users:

1. **Browse** videos on the home page
2. **Click** on any video card to watch
3. Use the built-in video player controls
4. **Navigate** back to browse more videos

## 🔧 Configuration

### Environment Variables

Edit `.env` file to customize:

- `PORT`: Server port (default: 3000)
- `HOST`: Server host (default: 0.0.0.0)
- `JWT_SECRET`: Secret key for JWT tokens (CHANGE THIS!)
- `MAX_FILE_SIZE`: Maximum upload size in bytes (default: 2GB)

### Supported Video Formats

- MP4
- MKV
- AVI
- MOV
- WebM
- FLV

### Supported Thumbnail Formats

- JPEG/JPG
- PNG
- WebP

## 🌐 Network Setup

### Local Network Only (Default)

By default, the app is accessible to anyone on your local WiFi network.

### Internet Access (Advanced)

To make the app accessible from outside your network:

1. **Port Forwarding**: Configure your router to forward port 3000
2. **Dynamic DNS**: Set up a DDNS service for a stable URL
3. **Security**: Consider adding HTTPS and stronger authentication

⚠️ Be cautious when exposing your server to the internet!

## 🐛 Troubleshooting

### Videos won't upload
- Check file size (must be < 2GB)
- Ensure you have the uploader or admin role
- Check browser console for errors

### Can't access from mobile
- Ensure devices are on the same WiFi network
- Check firewall settings
- Try the IP address shown in server logs

### Database errors
- Delete `server/database.sqlite` to reset
- Restart the server

## 📝 Scripts

- `npm run dev` - Start development mode (concurrent frontend & backend)
- `npm run server` - Start backend server only
- `npm run client` - Start frontend dev server only
- `npm run build` - Build frontend for production
- `npm start` - Start production server

## 🔒 Security Notes

- Change default admin password immediately
- Keep JWT_SECRET secure and random
- This app is designed for local/trusted networks
- For production use, add HTTPS, rate limiting, and enhanced security

## 🎨 Customization

### Changing the Theme

Edit `src/index.css` to customize colors:

```css
:root {
  --color-primary: #E50914;      /* Main brand color */
  --color-background: #141414;   /* Background color */
  /* ... more variables */
}
```

### Adding Features

The codebase is well-structured for adding features:
- `server/`: Add new API routes
- `src/pages/`: Add new pages
- `src/components/`: Add new components

## 📄 License

MIT License - feel free to use and modify!

## 🤝 Contributing

This is a personal project, but feel free to fork and customize for your needs!

## 💡 Tips

- **Storage**: Monitor your disk space as videos can be large
- **Performance**: For many videos, consider adding pagination
- **Backup**: Regularly backup the `server/database.sqlite` and `uploads/` folder
- **Quality**: Compress videos before uploading for better streaming performance

---

Enjoy streaming with your friends! 🎉🍿
