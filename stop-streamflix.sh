#!/bin/bash
# StreamFlix Stop Script

echo "🛑 Stopping StreamFlix..."

# Kill node server
pkill -f "node server/server.js"
echo "✅ Server stopped"

# Kill cloudflared
pkill -f "cloudflared tunnel run streamflix"
echo "✅ Tunnel stopped"

echo "🎬 StreamFlix is now offline"
