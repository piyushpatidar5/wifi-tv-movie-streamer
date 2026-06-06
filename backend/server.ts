// ===============================
// server.ts
// ===============================

import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import mime from "mime-types";
import os from "os";

const app = express();

/**
 * =========================
 * CONFIG
 * =========================
 */

const PORT = 4000;

const VIDEOS_DIR =
    "/Users/piyush/Downloads/Movies/videos";

const SUPPORTED_FORMATS = [
    ".mp4",
    ".mkv",
    ".avi",
    ".mov"
];

/**
 * =========================
 * GET LOCAL IP
 * =========================
 */

function getLocalIPAddress(): string {

    const interfaces = os.networkInterfaces();

    for (const interfaceName of Object.keys(interfaces)) {

        const networkInterface =
            interfaces[interfaceName];

        if (!networkInterface) continue;

        for (const net of networkInterface) {

            const isIPv4 =
                net.family === "IPv4";

            const isInternal =
                net.internal;

            if (isIPv4 && !isInternal) {
                return net.address;
            }
        }
    }

    return "localhost";
}

const HOST = getLocalIPAddress();

/**
 * =========================
 * MIDDLEWARE
 * =========================
 */

app.use(cors());

app.use("/movies", express.static(VIDEOS_DIR));

/**
 * =========================
 * IMPORT MOVIE METADATA
 * =========================
 */

import { movieMetadata } from "./movieMetadata";




/**
 * =========================
 * VIDEO LIST API
 * =========================
 */

app.get("/api/videos_old", (req, res) => {

    const files = fs.readdirSync(VIDEOS_DIR)

        .filter(file => !file.startsWith("."))

        .filter(file =>
            SUPPORTED_FORMATS.includes(
                path.extname(file).toLowerCase()
            )
        );

    const videos = files.map(file => ({
        name: file,
        streamUrl:
            `http://${HOST}:${PORT}/api/stream/${encodeURIComponent(file)}`
    }));

    res.json(videos);
});


/**
 * =========================
 * VIDEO LIST API
 * =========================
 */

app.get("/api/videos", (req, res) => {

    try {

        const files = fs.readdirSync(VIDEOS_DIR)

            .filter(file => !file.startsWith("."))

            .filter(file =>
                SUPPORTED_FORMATS.includes(
                    path.extname(file).toLowerCase()
                )
            );

        const videos = files.map(file => {

            const metadata =
                movieMetadata[file] || {};

            const title =
                metadata.title ||
                path.parse(file).name;

            return {

                id: file
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, "_"),

                title,

                url:
                    `http://${HOST}:${PORT}/api/stream/${encodeURIComponent(file)}`,

                thumbnail:
                    metadata.thumbnail || "",

                category:
                    metadata.category || "Movies",

                description:
                    metadata.description ||
                    `${title} available for streaming.`,

                duration:
                    metadata.duration || "120m",

                rating:
                    metadata.rating || "8.0"
            };
        });

        res.json(videos);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: "Failed to load videos"
        });
    }
});

/**
 * =========================
 * STREAM API
 * =========================
 */

app.get("/api/stream/:filename", (req, res) => {

    try {

        const filename =
            decodeURIComponent(req.params.filename);

        const filePath =
            path.join(VIDEOS_DIR, filename);

        const safePath =
            path.normalize(filePath);

        if (!safePath.startsWith(VIDEOS_DIR)) {
            return res.status(403).send("Access denied");
        }

        if (!fs.existsSync(safePath)) {
            return res.status(404).send("File not found");
        }

        const stat =
            fs.statSync(safePath);

        const fileSize =
            stat.size;

        const range =
            req.headers.range;

        const contentType =
            mime.lookup(safePath) || "video/mp4";

        res.setHeader(
            "Accept-Ranges",
            "bytes"
        );

        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        if (!range) {

            res.writeHead(200, {
                "Content-Length": fileSize,
                "Content-Type": contentType
            });

            fs.createReadStream(safePath, {
                highWaterMark: 1024 * 1024
            }).pipe(res);

            return;
        }

        const parts =
            range.replace(/bytes=/, "").split("-");

        const start =
            parseInt(parts[0], 10);

        const end = parts[1]
            ? parseInt(parts[1], 10)
            : Math.min(
                start + 5 * 1024 * 1024,
                fileSize - 1
            );

        if (start >= fileSize) {
            return res
                .status(416)
                .send("Range Not Satisfiable");
        }

        const chunkSize =
            end - start + 1;

        const stream =
            fs.createReadStream(safePath, {
                start,
                end,
                highWaterMark: 1024 * 1024
            });

        res.writeHead(206, {
            "Content-Range":
                `bytes ${start}-${end}/${fileSize}`,
            "Content-Length": chunkSize,
            "Content-Type": contentType
        });

        stream.pipe(res);

    } catch (err) {

        console.error(err);

        res.status(500).send("Streaming error");
    }
});

/**
 * =========================
 * START SERVER
 * =========================
 */

app.listen(PORT, "0.0.0.0", () => {

    console.log("\n====================================");

    console.log("✅ Movie Streaming Server Running");

    console.log(`📺 Local Network URL:`);

    console.log(`👉 http://${HOST}:${PORT}`);

    console.log(`🎬 Videos API:`);

    console.log(`👉 http://${HOST}:${PORT}/api/videos`);

    console.log("====================================\n");
});