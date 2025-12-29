#!/bin/bash
# Start CodeTeacher Frontend

cd "$(dirname "$0")/frontend"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start the dev server
echo "Starting CodeTeacher frontend on http://localhost:5173"
npm run dev
