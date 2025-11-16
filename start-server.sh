#!/bin/bash

# DigiDoc Server Startup Script
# This script checks prerequisites and starts the server

echo "🚀 Starting DigiDoc Server..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check if MongoDB is running
if ! pgrep -x mongod > /dev/null; then
    echo "⚠️  MongoDB is not running. Starting MongoDB..."
    echo "   Please start MongoDB manually or install it if not installed."
    echo "   On macOS with Homebrew: brew services start mongodb-community"
    exit 1
fi

echo "✅ MongoDB is running"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "✅ Dependencies installed"

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
PORT=3000
JWT_SECRET=your-secret-key-change-in-production-$(date +%s)
MONGODB_URI=mongodb://localhost:27017/digidoc
EOF
    echo "✅ .env file created"
else
    echo "✅ .env file exists"
fi

echo ""
echo "🌐 Starting server on http://localhost:3000"
echo "   Press Ctrl+C to stop the server"
echo ""

# Start the server
npm start

