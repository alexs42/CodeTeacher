#!/bin/bash
# Start CodeTeacher Frontend - Single command setup & run

set -e  # Exit on error

cd "$(dirname "$0")/frontend"

# Install deps if needed (npm ci is faster when lock file exists)
[ ! -d "node_modules" ] && npm install --silent

echo "Starting CodeTeacher frontend on http://localhost:5173"
npm run dev
