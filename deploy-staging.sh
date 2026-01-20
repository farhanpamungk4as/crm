#!/bin/bash

# Deploy to staging environment from develop branch

echo "🚀 Starting staging deployment..."

# Switch to develop branch
echo "📋 Switching to develop branch..."
git checkout develop

# Pull latest changes
echo "⬇️ Pulling latest changes..."
git pull origin develop

# Build and deploy with docker-compose
echo "🐳 Building and deploying staging environment..."
docker compose -f docker-compose.staging.yml up --build -d

# Check if deployment was successful
if [ $? -eq 0 ]; then
    echo "✅ Staging deployment completed successfully!"
    echo "🌐 Application is running on http://localhost:3030"
else
    echo "❌ Staging deployment failed!"
    exit 1
fi