// ============================================
// checkMissingMovies.ts
// ============================================

import fs from "fs";
import path from "path";
import { exec } from "child_process";

/**
 * ============================================
 * CONFIG
 * ============================================
 */

const VIDEOS_DIR =
    "/Users/piyush/Downloads/Movies/videos";

const METADATA_FILE =
    "/Users/piyush/Documents/movie-streaming-app/backend/movieMetadata.ts";

/**
 * Supported formats
 */

const SUPPORTED_FORMATS = [
    ".mp4",
    ".mkv",
    ".avi",
    ".mov"
];

/**
 * ============================================
 * LOAD movieMetadata.ts
 * ============================================
 */

function loadMovieMetadata(): Record<string, any> {

    try {

        const content =
            fs.readFileSync(
                METADATA_FILE,
                "utf-8"
            );

        /**
         * Extract:
         * export const movieMetadata = { ... }
         */

        const match =
            content.match(
                /export\s+const\s+movieMetadata\s*[:=][\s\S]*?=\s*({[\s\S]*});?/m
            );

        if (!match) {

            console.error(
                "❌ Could not parse movieMetadata.ts"
            );

            return {};
        }

        const objectString =
            match[1];

        return eval(`(${objectString})`);

    } catch (err) {

        console.error(
            "❌ Failed to load metadata",
            err
        );

        return {};
    }
}

/**
 * ============================================
 * CHECK MISSING MOVIES
 * ============================================
 */

async function checkMovies() {

    console.log(
        "\n🎬 Checking movie metadata...\n"
    );

    const metadata =
        loadMovieMetadata();

    const files = fs.readdirSync(VIDEOS_DIR)

        .filter(file => !file.startsWith("."))

        .filter(file =>
            SUPPORTED_FORMATS.includes(
                path.extname(file).toLowerCase()
            )
        );

    const missingEntries: string[] = [];

    const missingThumbnails: string[] = [];

    /**
     * Scan all movies
     */

    for (const file of files) {

        const movie =
            metadata[file];

        /**
         * Entire metadata missing
         */

        if (!movie) {

            missingEntries.push(file);

            continue;
        }

        /**
         * Thumbnail missing
         */

        if (
            !movie.thumbnail ||
            movie.thumbnail.trim() === ""
        ) {

            missingThumbnails.push(file);
        }
    }

    /**
     * Nothing missing
     */

    if (
        missingEntries.length === 0 &&
        missingThumbnails.length === 0
    ) {

        console.log(
            "✅ All movies have metadata + thumbnails\n"
        );

        return;
    }

    /**
     * ============================================
     * CREATE HTML REPORT
     * ============================================
     */

    const html = `
    <html>

    <head>

    <title>Movie Metadata Report</title>

    <style>

        body {
            font-family: Arial;
            background: #111;
            color: #fff;
            padding: 40px;
            line-height: 1.6;
        }

        h1 {
            color: #00ff99;
        }

        .card {
            background: #1e1e1e;
            padding: 20px;
            margin-top: 25px;
            border-radius: 16px;
        }

        input, textarea {
            width: 100%;
            margin-top: 8px;
            margin-bottom: 16px;
            padding: 12px;
            border-radius: 8px;
            border: none;
            background: #2b2b2b;
            color: white;
            font-size: 14px;
            box-sizing: border-box;
        }

        button {
            background: #00ff99;
            border: none;
            padding: 12px 18px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: bold;
        }

        button:hover {
            opacity: 0.9;
        }

        .preview {
            background: #0f0f0f;
            padding: 16px;
            border-radius: 12px;
            margin-top: 16px;
            white-space: pre-wrap;
            overflow-x: auto;
            font-family: monospace;
            border: 1px solid #333;
        }

        .movie-title {
            font-size: 20px;
            color: #ffd166;
            margin-bottom: 16px;
            word-break: break-word;
        }

        pre {
            white-space: pre-wrap;
            word-break: break-word;
        }

    </style>

    </head>

    <body>

    <h1>🎬 Movie Metadata Report</h1>

    <p>
        Missing movie metadata detected.
        Fill details and copy generated JSON.
    </p>

    ${
        missingEntries.map((movie, index) => {

            const cleanTitle = movie
                .replace(/\.[^/.]+$/, "")
                .replace(/[_\.]/g, " ");

            return `

            <div class="card">

                <div class="movie-title">
                    ${movie}
                </div>

                <label>Title</label>

                <input
                    id="title-${index}"
                    value="${cleanTitle}"
                />

                <label>Thumbnail URL</label>

                <input
                    id="thumbnail-${index}"
                    placeholder="https://..."
                />

                <label>Category</label>

                <input
                    id="category-${index}"
                    value="Movies"
                />

                <label>Description</label>

                <textarea
                    id="description-${index}"
                    rows="4"
                >${cleanTitle} available for streaming.</textarea>

                <label>Duration</label>

                <input
                    id="duration-${index}"
                    value="120m"
                />

                <label>Rating</label>

                <input
                    id="rating-${index}"
                    value="8.0"
                />

                <button onclick="generate(${index}, \`${movie}\`)">
                    Generate Metadata
                </button>

                <div
                    id="preview-${index}"
                    class="preview"
                    style="display:none;"
                ></div>

            </div>
            `;
        }).join("")
    }

    <script>

    function generate(index, movie) {

        const title =
            document.getElementById(
                \`title-\${index}\`
            ).value;

        const thumbnail =
            document.getElementById(
                \`thumbnail-\${index}\`
            ).value;

        const category =
            document.getElementById(
                \`category-\${index}\`
            ).value;

        const description =
            document.getElementById(
                \`description-\${index}\`
            ).value;

        const duration =
            document.getElementById(
                \`duration-\${index}\`
            ).value;

        const rating =
            document.getElementById(
                \`rating-\${index}\`
            ).value;

        const json =

\`"\${movie}": {
    title: "\${title}",
    thumbnail: "\${thumbnail}",
    category: "\${category}",
    description: "\${description}",
    duration: "\${duration}",
    rating: "\${rating}"
}\`;

        const preview =
            document.getElementById(
                \`preview-\${index}\`
            );

        preview.style.display = "block";

        preview.innerHTML =

\`
<button onclick="copyText(\${index})">
    Copy
</button>

<pre id="copy-\${index}">
\${json}
</pre>
\`;
    }

    function copyText(index) {

        const text =
            document.getElementById(
                \`copy-\${index}\`
            ).innerText;

        navigator.clipboard.writeText(text);

        alert("Copied metadata!");
    }

    </script>

    </body>
    </html>
    `;

    /**
     * ============================================
     * SAVE REPORT
     * ============================================
     */

    const reportPath =
        "/tmp/movie-metadata-report.html";

    fs.writeFileSync(
        reportPath,
        html
    );

    /**
     * ============================================
     * OPEN IN BROWSER
     * ============================================
     */

    exec(`open ${reportPath}`);

    console.log(
        "✅ Opened movie metadata report in browser\n"
    );
}

/**
 * ============================================
 * RUN
 * ============================================
 */

checkMovies();