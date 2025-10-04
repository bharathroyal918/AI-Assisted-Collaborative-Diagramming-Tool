#!/bin/bash

echo "Setting up AI Collaborative Diagramming Tool..."

# Create project structure
mkdir -p backend/app/routes
mkdir -p frontend/src/components
mkdir -p frontend/src/services
mkdir -p frontend/src/utils
mkdir -p frontend/public

# Create empty __init__.py files
touch backend/app/__init__.py
touch backend/app/routes/__init__.py

# Make sure we have Node.js and Python
if ! command -v node &> /dev/null; then
    echo "Node.js is required but not installed. Please install Node.js first."
    exit 1
fi

if ! command -v python3 &> /dev/null; then
    echo "Python 3 is required but not installed. Please install Python 3 first."
    exit 1
fi

# Check for Docker
if ! command -v docker &> /dev/null; then
    echo "Docker is recommended but not found. You can still run manually."
fi

echo "Setup complete! Please:"
echo "1. Add your OpenAI API key to backend/.env"
echo "2. Run 'docker-compose up --build' or follow manual setup instructions"
echo "3. Access the application at http://localhost:3000"