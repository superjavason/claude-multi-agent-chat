#!/bin/bash

# Claude Multi-Agent Chat System Startup Script

echo "🚀 Starting Claude Multi-Agent Chat System..."
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  Warning: .env.local file not found!"
    echo "Creating .env.local from env.example..."
    cp env.example .env.local
    echo ""
    echo "📝 Please edit .env.local and add your ANTHROPIC_API_KEY"
    echo "Then run this script again."
    exit 1
fi

# Check if ANTHROPIC_API_KEY is set in .env.local
if ! grep -q "ANTHROPIC_API_KEY=.*[^=]" .env.local; then
    echo "❌ Error: ANTHROPIC_API_KEY is not set in .env.local"
    echo "Please add your Anthropic API key and try again."
    exit 1
fi

# Check if proxy is configured
if grep -q "HTTPS_PROXY=.*[^=]" .env.local || grep -q "HTTP_PROXY=.*[^=]" .env.local; then
    echo "🌐 Proxy configuration detected"
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    pnpm install
fi

echo "✅ Configuration verified"
echo ""
echo "🌐 Starting servers..."
echo "  - Next.js app will run on http://localhost:3000"
echo "  - WebSocket server will run on http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Start both servers
pnpm dev:all
