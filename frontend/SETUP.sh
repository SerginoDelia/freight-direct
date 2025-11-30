#!/bin/bash

# Freight Direct Frontend Setup Script

echo "🚀 Setting up Freight Direct Frontend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo "✅ npm version: $(npm -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully!"

# Start development server
echo "🚀 Starting development server..."
echo "Frontend will be available at: http://localhost:5173"
echo "Make sure the backend is running at: http://localhost:3000"
echo ""

npm run dev

