#!/bin/bash

# Deploy to production environment from main branch

echo "🚀 Starting production deployment..."

# Switch to main branch
echo "📋 Switching to main branch..."
git checkout main

# Pull latest changes
echo "⬇️ Pulling latest changes..."
git pull origin main

# Build and deploy with docker-compose
echo "🐳 Building and deploying production environment..."
docker compose -f docker-compose.prod.yml up --build -d

# Check if deployment was successful
if [ $? -eq 0 ]; then
    echo "✅ Production deployment completed successfully!"
    echo "🌐 Application is running on http://localhost:3031"
else
    echo "❌ Production deployment failed!"
    exit 1
fi