#!/bin/bash

echo "Stopping Movie Streaming App..."

lsof -ti tcp:4000 | xargs kill -9 2>/dev/null || true
lsof -ti tcp:5173 | xargs kill -9 2>/dev/null || true

pkill -f "yarn dev" 2>/dev/null || true
pkill -f "npm run dev" 2>/dev/null || true

osascript -e 'display notification "Movie Streaming App Stopped" with title "Movie App"'

