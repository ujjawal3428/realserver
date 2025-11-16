#!/bin/bash

# Quick script to check if server is running

echo "🔍 Checking DigiDoc Server Status..."
echo ""

# Check if server is running on port 3000
if lsof -i :3000 > /dev/null 2>&1; then
    echo "✅ Server is RUNNING on port 3000"
    echo ""
    echo "You can test it by visiting:"
    echo "   http://localhost:3000/api"
    echo ""
    lsof -i :3000 | grep LISTEN
else
    echo "❌ Server is NOT running on port 3000"
    echo ""
    echo "To start the server, run:"
    echo "   cd server"
    echo "   npm start"
    echo ""
    echo "Or use the startup script:"
    echo "   cd server"
    echo "   ./start-server.sh"
fi

echo ""
echo "📊 MongoDB Status:"
if pgrep -x mongod > /dev/null; then
    echo "   ✅ MongoDB is running"
else
    echo "   ❌ MongoDB is not running"
    echo "   Start it with: brew services start mongodb-community"
fi

