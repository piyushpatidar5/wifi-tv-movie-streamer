# 🎬 Video Streaming App

Turn your laptop into a personal Netflix for your TV.

This project allows you to stream videos stored on your laptop directly to any TV browser on the same Wi-Fi network.

No HDMI cables.
No USB drives.
No casting devices.

## How It Works

The project consists of:

### Backend

* Serves video files
* Exposes streaming APIs
* Runs on port `4000`

### Frontend

* TV-friendly user interface
* Video player
* Runs on port `5173`

### Automation

* Starts backend and frontend
* Detects the backend URL
* Updates frontend configuration automatically
* Generates a TV-accessible URL

### macOS Apps

* Start Video App
* Stop Video App

Launch the entire setup with one click.

---

# Project Structure

```text
video-streaming-app/
│
├── backend/
│
├── frontend/
│
├── start-video-app.sh
│
├── stop-video-app.sh
│
└── README.md
```

---

# Prerequisites

Install:

* Node.js (v20 recommended)
* npm
* yarn
* macOS (for Automator integration)

Verify:

```bash
node -v
npm -v
yarn -v
```

---

# Installation

Clone:

```bash
git clone https://github.com/piyushpatidar5/wifi-tv-video-streamer
cd video-streaming-app
```

Install backend dependencies:

```bash
cd backend
yarn install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

---

# Configure Start Script

Open:

```bash
start-video-app.sh
```

Update the paths:

```bash
BACKEND_DIR="/Users/your-user/path/video-streaming-app/backend"

FRONTEND_DIR="/Users/your-user/path/video-streaming-app/frontend"
```

Example:

```bash
BACKEND_DIR="/Users/john/Documents/video-streaming-app/backend"

FRONTEND_DIR="/Users/john/Documents/video-streaming-app/frontend"
```

Save the file.

Make executable:

```bash
chmod +x start-video-app.sh
chmod +x stop-video-app.sh
```

---

# Running the Application

Start:

```bash
./start-video-app.sh
```

When startup completes, you'll see something like:

```text
http://192.168.1.100:5173
```

Open that URL on your TV browser.

Requirements:

* Laptop and TV must be connected to the same Wi-Fi network.

---

# Stop the Application

```bash
./stop-video-app.sh
```

---

# Create macOS Start App

1. Open Automator
2. Create new Application
3. Add "Run Shell Script"
4. Paste:

```bash
/bin/bash /FULL/PATH/start-video-app.sh
```

Example:

```bash
/bin/bash /Users/john/Documents/video-streaming-app/start-video-app.sh
```

5. Save as:

```text
Start Video App.app
```

---

# Create macOS Stop App

1. Open Automator
2. Create new Application
3. Add "Run Shell Script"
4. Paste:

```bash
/bin/bash /FULL/PATH/stop-video-app.sh
```

5. Save as:

```text
Stop Video App.app
```

---

# Troubleshooting

## Backend does not start

Check:

```bash
cd backend
yarn dev
```

Review any startup errors.

---

## Frontend does not start

Check:

```bash
cd frontend
npm run dev
```

Review any startup errors.

---

## TV cannot access the URL

Verify laptop and TV are on the same Wi-Fi network.

Check your laptop IP:

```bash
ipconfig getifaddr en0
```

Try opening:

```text
http://YOUR_IP:5173
```

from another device on the network.

---

## Port already in use

Check:

```bash
lsof -i :4000
lsof -i :5173
```

Kill:

```bash
kill -9 <PID>
```

or run:

```bash
./stop-video-app.sh
```

---

## Automator App does nothing

Use full absolute paths.

Incorrect:

```bash
~/video-streaming-app/start-video-app.sh
```

Correct:

```bash
/Users/your-user/video-streaming-app/start-video-app.sh
```

---

## Permission denied

Run:

```bash
chmod +x start-video-app.sh
chmod +x stop-video-app.sh
```

---

# Built With

* Node.js
* TypeScript
* Vite
* Bash
* macOS Automator

---

# Disclaimer

This project is intended for streaming media you legally own within your local network.
