#!/bin/bash

set -e

BACKEND_DIR="/Users/piyush/Documents/movie-streaming-app/backend"
FRONTEND_DIR="/Users/piyush/Documents/movie-streaming-app/frontend"
CONSTANT_FILE="$FRONTEND_DIR/src/constant.ts"

BACKEND_LOG="/tmp/movie_backend.log"
FRONTEND_LOG="/tmp/movie_frontend.log"

BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
echo ""
echo "🛑 Stopping services..."

```
[ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null || true
[ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null || true

exit 0
```

}

trap cleanup INT TERM

echo "🧹 Cleaning old processes..."

lsof -ti tcp:4000 | xargs kill -9 2>/dev/null || true
lsof -ti tcp:5173 | xargs kill -9 2>/dev/null || true

rm -f "$BACKEND_LOG" "$FRONTEND_LOG"

echo ""
echo "🚀 Starting backend..."
echo ""

cd "$BACKEND_DIR"

yarn dev > "$BACKEND_LOG" 2>&1 &
BACKEND_PID=$!

for i in {1..30}; do
if lsof -iTCP:4000 -sTCP:LISTEN >/dev/null 2>&1; then
break
fi
sleep 1
done

if ! lsof -iTCP:4000 -sTCP:LISTEN >/dev/null 2>&1; then
echo "❌ Backend failed to start"
echo ""
cat "$BACKEND_LOG"
exit 1
fi

sleep 2

BACKEND_URL=$(grep -o 'http://[^ ]*:4000' "$BACKEND_LOG" | head -1)

if [ -z "$BACKEND_URL" ]; then
echo "❌ Could not detect backend URL"
echo ""
cat "$BACKEND_LOG"
exit 1
fi

echo "✅ Backend running"
echo "👉 $BACKEND_URL"

echo ""
echo "📝 Updating frontend API..."

perl -pi -e 's|export const API = ".*?";|export const API = "'"$BACKEND_URL"'";|' "$CONSTANT_FILE"

echo "✅ Updated API:"
grep "export const API" "$CONSTANT_FILE" || true

echo ""
echo "🚀 Starting frontend..."
echo ""

cd "$FRONTEND_DIR"

npm run dev -- --host --strictPort > "$FRONTEND_LOG" 2>&1 &
FRONTEND_PID=$!

sleep 5

FRONTEND_URL=$(grep "Network:" "$FRONTEND_LOG" | awk '{print $3}' | head -1)

if [ -z "$FRONTEND_URL" ]; then
echo "❌ Could not detect frontend URL"
echo ""
cat "$FRONTEND_LOG"
exit 1
fi

echo ""
echo "===================================================="
echo "🎬 MOVIE STREAMING APP READY"
echo ""
echo "📺 OPEN THIS URL ON YOUR TV"
echo ""
echo "👉 $FRONTEND_URL"
echo ""
echo "===================================================="
echo ""

echo "Backend PID : $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"

echo ""
echo "📜 Live Logs (Ctrl+C to stop)"
echo ""

tail -f "$BACKEND_LOG" "$FRONTEND_LOG"
