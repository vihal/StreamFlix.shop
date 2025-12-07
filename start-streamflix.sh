#!/bin/bash
# StreamFlix Startup Script
# Run this to start your streaming service

cd /home/xavier/Desktop/Netflix

echo "🚀 Starting StreamFlix..."

# Start the production server in background
NODE_ENV=production nohup node server/server.js > server.log 2>&1 &
echo "✅ Server started (PID: $!)"

# Wait for server to be ready
sleep 2

# Start Cloudflare tunnel
echo "🌐 Starting Cloudflare tunnel..."
nohup cloudflared tunnel run streamflix > tunnel.log 2>&1 &
echo "✅ Tunnel started (PID: $!)"

echo ""
echo "🎬 StreamFlix is now live at: https://streamflix.shop"
echo ""
echo "To stop: ./stop-streamflix.sh"
