# FFmpeg Installation Guide

## What is FFmpeg?

FFmpeg is required for automatic video conversion (MKV → MP4) to ensure all videos play smoothly on all devices.

## Installation

Run this command and enter your password:

```bash
sudo apt install -y ffmpeg
```

## Verify Installation

After installation, verify it worked:

```bash
ffmpeg -version
```

You should see version information.

## Restart the Server

After installing FFmpeg, restart the application:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
cd /home/xavier/Desktop/Netflix
npm start
```

## How It Works

Once FFmpeg is installed:
1. Upload any MKV file
2. Server automatically converts it to MP4
3. Original MKV is deleted to save space
4. MP4 version plays on all devices

## Without FFmpeg

If FFmpeg is not installed:
- MKV files will still upload
- They will be stored as MKV (no conversion)
- Playback may not work on all browsers/devices

---

**Recommendation**: Install FFmpeg for the best user experience!
