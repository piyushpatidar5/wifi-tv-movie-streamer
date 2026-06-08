import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import mime from "mime-types";
import os from "os";

const app = express();
app.use(cors());

/**
 * =========================
 * CONFIG
 * =========================
 */
const PORT = 4000;
const VIDEOS_DIR = "/Users/piyush/Downloads/Movies/videos";
const SUPPORTED_FORMATS = [".mp4", ".mkv", ".avi", ".mov"];

function getLocalIPAddress(): string {
    const interfaces = os.networkInterfaces();
    for (const interfaceName of Object.keys(interfaces)) {
        const networkInterface = interfaces[interfaceName];
        if (!networkInterface) continue;
        for (const net of networkInterface) {
            if (net.family === "IPv4" && !net.internal) {
                return net.address;
            }
        }
    }
    return "localhost";
}

const HOST = getLocalIPAddress();

app.use("/movies", express.static(VIDEOS_DIR));

import { movieMetadata } from "./movieMetadata";

/**
 * =========================
 * API ENDPOINTS (Backwards Compatible)
 * =========================
 */
app.get("/api/videos_old", (req, res) => {
    try {
        const files = fs.readdirSync(VIDEOS_DIR)
            .filter(file => !file.startsWith(".") && SUPPORTED_FORMATS.includes(path.extname(file).toLowerCase()));

        const videos = files.map(file => ({
            name: file,
            streamUrl: `http://${HOST}:${PORT}/api/stream/${encodeURIComponent(file)}`
        }));
        res.json(videos);
    } catch (err) {
        res.status(500).json({ error: "Failed to load videos" });
    }
});

app.get("/api/videos", (req, res) => {
    try {
        const files = fs.readdirSync(VIDEOS_DIR)
            .filter(file => !file.startsWith(".") && SUPPORTED_FORMATS.includes(path.extname(file).toLowerCase()));

        const videos = files.map(file => {
            const metadata = movieMetadata[file] || {};
            const title = metadata.title || path.parse(file).name;

            return {
                id: file.toLowerCase().replace(/[^a-z0-9]/g, "_"),
                title,
                name: file,
                url: `http://${HOST}:${PORT}/api/stream/${encodeURIComponent(file)}`,
                streamUrl: `http://${HOST}:${PORT}/api/stream/${encodeURIComponent(file)}`,
                thumbnail: metadata.thumbnail || "",
                category: metadata.category || "Movies",
                description: metadata.description || `${title} available for streaming.`,
                duration: metadata.duration || "120m",
                rating: metadata.rating || "8.0"
            };
        });
        res.json(videos);
    } catch (err) {
        res.status(500).json({ error: "Failed to load videos" });
    }
});

/**
 * =========================
 * STREAM API (Ultra Seeking Optimization for MKV)
 * =========================
 */
app.get("/api/stream/:filename", (req, res) => {
    let stream: fs.ReadStream | null = null;

    try {
        const filename = decodeURIComponent(req.params.filename);
        const filePath = path.normalize(path.join(VIDEOS_DIR, filename));

        // Security check
        if (!filePath.startsWith(VIDEOS_DIR) || !fs.existsSync(filePath)) {
            return res.status(403).send("Access denied");
        }

        const stat = fs.statSync(filePath);
        const fileSize = stat.size;
        const range = req.headers.range;
        
        // MKV files must be explicitly typed so the TV handles container parsing properly
        const contentType = mime.lookup(filePath) || "video/x-matroska";

        // CRITICAL: When fast-forwarding, TVs abruptly cancel requests. 
        // We destroy the stream immediately to prevent CPU/IO freezing.
        req.on("close", () => {
            if (stream) {
                stream.destroy();
                stream = null;
            }
        });

        // If TV requests the whole file initially
        if (!range) {
            res.writeHead(200, {
                "Content-Length": fileSize,
                "Content-Type": contentType,
                "Accept-Ranges": "bytes"
            });
            stream = fs.createReadStream(filePath, { highWaterMark: 512 * 1024 });
            stream.pipe(res);
            return;
        }

        // Parse standard Byte Range Request
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        let end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

        // Boundary safety check
        if (start >= fileSize || end >= fileSize) {
            res.setHeader("Content-Range", `bytes */${fileSize}`);
            return res.status(416).send("Requested range not satisfiable");
        }

        const chunkSize = (end - start) + 1;

        // HIGH PERFORMANCE HEADERS FOR SMART TV PARSING
        res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${fileSize}`,
            "Accept-Ranges": "bytes",
            "Content-Length": chunkSize,
            "Content-Type": contentType,
            // Keep connection alive so TV can quickly request footer index data chunks
            "Connection": "keep-alive",
            "Cache-Control": "public, max-age=86400" 
        });

        // Boost highWaterMark chunk allocation buffer to 512KB for smooth local network delivery
        stream = fs.createReadStream(filePath, { 
            start, 
            end, 
            highWaterMark: 512 * 1024 
        });
        
        stream.pipe(res);

    } catch (err) {
        console.error("Streaming error caught:", err);
        if (stream) (stream as fs.ReadStream).destroy();
        if (!res.headersSent) {
            res.status(500).send("Streaming pipeline failure");
        }
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log("\n====================================");
    console.log("✅ Movie Streaming Server Running");
    console.log(`👉 http://${HOST}:${PORT}`);
    console.log("====================================\n");
});