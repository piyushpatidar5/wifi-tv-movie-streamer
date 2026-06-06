import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import mime from "mime-types";
import { spawn } from "child_process";

const app = express();

const PORT = 4000;

const videosDir =
    "/Users/piyush/Downloads/Movies/videos";


app.use(cors()); app.use("/movies", express.static(videosDir));

const SUPPORTED_FORMATS = [
    ".mp4",
    ".mkv",
    ".avi",
    ".mov"
];

app.get("/api/videos", (req, res) => {

    const files = fs.readdirSync(videosDir)

        .filter(file => !file.startsWith("."))
        .filter(file =>
            SUPPORTED_FORMATS.includes(
                path.extname(file).toLowerCase()
            )
        );

    const videos = files.map(file => ({
        name: file,
        streamUrl:
            `http://10.104.136.80:4000/api/stream/${encodeURIComponent(file)}`
    }));

    res.json(videos);
});

app.get("/api/stream/:filename", (req, res) => {
    try {
        const filename = decodeURIComponent(req.params.filename);
        const filePath = path.join(videosDir, filename);
        const safePath = path.normalize(filePath);

        if (!safePath.startsWith(videosDir)) {
            return res.status(403).send("Access denied");
        }

        if (!fs.existsSync(safePath)) {
            return res.status(404).send("File not found");
        }

        const stat = fs.statSync(safePath);
        const fileSize = stat.size;

        const range = req.headers.range;

        const contentType = mime.lookup(safePath) || "video/mp4";

        // 🔥 IMPORTANT: force browser streaming stability
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Cache-Control", "no-store");

        if (!range) {
            // fallback full stream
            res.writeHead(200, {
                "Content-Length": fileSize,
                "Content-Type": contentType
            });

            fs.createReadStream(safePath, {
                highWaterMark: 1024 * 1024 // 1MB chunks
            }).pipe(res);

            return;
        }

        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);

        const end = parts[1]
            ? parseInt(parts[1], 10)
            : Math.min(start + 5 * 1024 * 1024, fileSize - 1); // 🔥 5MB chunks

        if (start >= fileSize) {
            return res.status(416).send("Range Not Satisfiable");
        }

        const chunkSize = end - start + 1;

        const stream = fs.createReadStream(safePath, {
            start,
            end,
            highWaterMark: 1024 * 1024 // smoother streaming
        });

        res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${fileSize}`,
            "Content-Length": chunkSize,
            "Content-Type": contentType
        });

        stream.pipe(res);

    } catch (err) {
        console.error(err);
        res.status(500).send("Streaming error");
    }
});

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});