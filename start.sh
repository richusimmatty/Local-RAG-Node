#!/bin/bash

# Secure-Local-RAG Node.js - Quick Start Script

echo "🚀 Starting Secure-Local-RAG Node.js..."
echo ""

# Check if PostgreSQL is running
echo "📊 Checking PostgreSQL..."
if docker ps | grep -q secure-postgres; then
    echo "✓ PostgreSQL is already running"
else
    echo "Starting PostgreSQL..."
    docker-compose up -d
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
fi

echo ""
echo "🔒 Privacy Gate Status:"
if curl -s http://localhost:8080/health > /dev/null 2>&1; then
    echo "✓ Privacy Gate is running"
else
    echo "⚠️  Privacy Gate is NOT running"
    echo "   Start it with: cd privacy-gate && python main.py"
fi

echo ""
echo "🤖 Ollama Status:"
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✓ Ollama is running"
else
    echo "⚠️  Ollama is NOT running"
    echo "   Make sure Ollama is installed and running"
fi

echo ""
echo "🌟 Starting Node.js server..."
npm start
