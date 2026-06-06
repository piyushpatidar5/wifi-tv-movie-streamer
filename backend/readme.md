# 🎬 Movie Metadata Checker

Automatically scans your local movie collection and detects:

- ❌ Movies missing metadata entries
- 🖼️ Movies missing thumbnail URLs

When missing items are found, the script automatically opens a beautiful HTML report in your browser.

Designed for:
- macOS
- Local movie streaming servers
- Android TV / Fire TV backends
- Personal Plex/Jellyfin-style setups


==================================================
📁 PROJECT STRUCTURE
==================================================

backend/
├── checkMissingMovies.ts
├── movieMetadata.ts
├── server.ts


==================================================
⚙️ CONFIGURATION
==================================================

Update these paths inside:

checkMissingMovies.ts


const VIDEOS_DIR =
    "/Users/piyush/Downloads/Movies/videos";

const METADATA_FILE =
    "/Users/piyush/Documents/movie-streaming-app/backend/movieMetadata.ts";


==================================================
🎞️ EXAMPLE METADATA FILE
==================================================

export const movieMetadata = {

    "Batman_Begins_2005.mkv": {
        title: "Batman Begins",
        thumbnail:
            "https://image.tmdb.org/t/p/original/example.jpg",
        category: "Action",
        description:
            "Bruce Wayne becomes Batman.",
        duration: "140m",
        rating: "8.2"
    }
};


==================================================
📦 INSTALL DEPENDENCIES
==================================================

npm install ts-node typescript @types/node


==================================================
▶️ RUN MANUALLY
==================================================

node --loader ts-node/esm checkMissingMovies.ts


==================================================
🖥️ WHAT HAPPENS
==================================================

The script:

1. Scans all movies in:
   /Downloads/Movies/videos

2. Compares them against:
   movieMetadata.ts

3. Detects:
   - missing movie metadata
   - missing thumbnail URLs

4. Generates:
   /tmp/movie-metadata-report.html

5. Automatically opens the report in browser


==================================================
📋 EXAMPLE REPORT
==================================================

🎬 Movie Metadata Report

❌ Missing Metadata
• New_Movie_2026.mkv
• Batman_New.mkv

🖼️ Missing Thumbnail URLs
• Dhoom_4.mkv


==================================================
🚀 AUTO RUN ON MACOS LOGIN
==================================================

1. Create LaunchAgents folder

mkdir -p ~/Library/LaunchAgents


--------------------------------------------------

2. Check node path

which node

Example output:

/opt/homebrew/bin/node

Copy this path.


--------------------------------------------------

3. Create plist file

nano ~/Library/LaunchAgents/com.movies.metadata.check.plist


--------------------------------------------------

4. Paste XML

Replace:
/opt/homebrew/bin/node

with your actual node path.


<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
"http://www.apple.com/DTDs/PropertyList-1.0.dtd">

<plist version="1.0">
<dict>

    <key>Label</key>
    <string>com.movies.metadata.check</string>

    <key>ProgramArguments</key>
    <array>

        <string>/opt/homebrew/bin/node</string>

        <string>--loader</string>
        <string>ts-node/esm</string>

        <string>/Users/piyush/Documents/movie-streaming-app/backend/checkMissingMovies.ts</string>

    </array>

    <key>WorkingDirectory</key>
    <string>/Users/piyush/Documents/movie-streaming-app/backend</string>

    <key>RunAtLoad</key>
    <true/>

    <key>StartInterval</key>
    <integer>86400</integer>

    <key>StandardOutPath</key>
    <string>/tmp/movie-check.log</string>

    <key>StandardErrorPath</key>
    <string>/tmp/movie-check-error.log</string>

</dict>
</plist>


--------------------------------------------------

5. Save nano

CTRL + O
ENTER
CTRL + X


--------------------------------------------------

6. Load LaunchAgent

launchctl load ~/Library/LaunchAgents/com.movies.metadata.check.plist


--------------------------------------------------

7. Verify

launchctl list | grep movies

Expected:

com.movies.metadata.check


--------------------------------------------------

8. Test Immediately

launchctl start com.movies.metadata.check


==================================================
📄 LOGS
==================================================

Output Log:

cat /tmp/movie-check.log


Error Log:

cat /tmp/movie-check-error.log


==================================================
🔄 RELOAD AFTER CHANGES
==================================================

launchctl unload ~/Library/LaunchAgents/com.movies.metadata.check.plist

launchctl load ~/Library/LaunchAgents/com.movies.metadata.check.plist


==================================================
❌ REMOVE LAUNCHAGENT
==================================================

launchctl unload ~/Library/LaunchAgents/com.movies.metadata.check.plist

rm ~/Library/LaunchAgents/com.movies.metadata.check.plist


==================================================
✅ FINAL FEATURES
==================================================

- Auto scans movie folder
- Detects missing metadata
- Detects missing posters
- Opens beautiful HTML report
- Runs automatically on login
- Runs daily
- Works fully offline
- No external APIs required


==================================================
🔮 FUTURE UPGRADES
==================================================

Possible improvements:

- 🎞️ Auto-download TMDB posters
- 🔎 Auto-search IMDB/TMDB
- 🧠 AI-generated descriptions
- 🎨 Poster preview grid
- 📺 TV show episode grouping
- ⭐ Auto ratings fetch
- 🗂️ Genre detection
- 📥 Auto metadata generator