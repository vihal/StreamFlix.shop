#!/bin/bash

# StreamFlix Setup Script
# This script helps you set up and run the StreamFlix application

echo "🎬 StreamFlix Setup Script"
echo "=========================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo ""
    echo "Installing Node.js..."
    echo ""
    
    # Update package list
    sudo apt update
    
    # Install Node.js and npm
    sudo apt install -y nodejs npm
    
    echo ""
    echo "✅ Node.js installed successfully!"
    echo "Version: $(node --version)"
    echo "npm version: $(npm --version)"
    echo ""
else
    echo "✅ Node.js is already installed"
    echo "Version: $(node --version)"
    echo "npm version: $(npm --version)"
    echo ""
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    echo "This may take a few minutes..."
    echo ""
    npm install
    echo ""
    echo "✅ Dependencies installed successfully!"
    echo ""
else
    echo "✅ Dependencies already installed"
    echo ""
fi

# Ask user how to run
echo "How would you like to start the application?"
echo ""
echo "1) Development mode (recommended for first use)"
echo "2) Production mode (build and start)"
echo "3) Exit"
echo ""
read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        echo ""
        echo "🚀 Starting development mode..."
        echo ""
        echo "Frontend will be available at: http://localhost:5173"
        echo "Backend will be available at: http://localhost:3000"
        echo ""
        echo "Login with:"
        echo "  Username: admin"
        echo "  Password: admin123"
        echo ""
        echo "Press Ctrl+C to stop the server"
        echo ""
        npm run dev
        ;;
    2)
        echo ""
        echo "🔨 Building frontend..."
        npm run build
        echo ""
        echo "✅ Build complete!"
        echo ""
        echo "🚀 Starting production server..."
        echo ""
        echo "Application will be available at: http://localhost:3000"
        echo ""
        echo "Login with:"
        echo "  Username: admin"
        echo "  Password: admin123"
        echo ""
        echo "Press Ctrl+C to stop the server"
        echo ""
        npm start
        ;;
    3)
        echo ""
        echo "👋 Goodbye!"
        exit 0
        ;;
    *)
        echo ""
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac
