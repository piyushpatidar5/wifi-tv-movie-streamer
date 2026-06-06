import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { Movie } from "../types/movie";
import { API } from "../constant";

export default function Watch() {
    const navigate = useNavigate();
    const videoRef = useRef<HTMLVideoElement>(null);
    const hideTimer = useRef<any>(null);
    const seekTimer = useRef<any>(null);

    const [params] = useSearchParams();
    const currentUrl = params.get("url");

    const [movies, setMovies] = useState<Movie[]>([]);
    const [showUI, setShowUI] = useState(true);
    const [isPlaying, setIsPlaying] = useState(true);

    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const [seekFeedback, setSeekFeedback] = useState<{
        value: number;
        direction: "left" | "right";
    } | null>(null);

    const [isFullscreen, setIsFullscreen] = useState(false);

    // LOAD
    useEffect(() => {
        axios.get(`${API}/api/videos_old`).then(res => setMovies(res.data));
    }, []);

    // CURRENT MOVIE
    const index = useMemo(() => {
        return movies.findIndex(m => m.streamUrl === currentUrl);
    }, [movies, currentUrl]);

    const movie = index >= 0 ? movies[index] : null;

    // UI AUTO HIDE
    const resetUI = () => {
        setShowUI(true);
        clearTimeout(hideTimer.current);

        hideTimer.current = setTimeout(() => {
            setShowUI(false);
        }, 2500);
    };

    // PLAY
    const safePlay = async () => {
        const v = videoRef.current;
        if (!v) return;
        try {
            await v.play();
            setIsPlaying(true);
        } catch { }
    };

    const safePause = () => {
        const v = videoRef.current;
        if (!v) return;
        v.pause();
        setIsPlaying(false);
    };

    const togglePlay = () => {
        const v = videoRef.current;
        if (!v) return;
        v.paused ? safePlay() : safePause();
    };

    // SEEK
    const showSeek = (sec: number) => {
        const direction = sec >= 0 ? "right" : "left";

        setSeekFeedback(prev => {
            const current = prev?.value ?? 0;
            return {
                value: current + sec,
                direction
            };
        });

        clearTimeout(seekTimer.current);
        seekTimer.current = setTimeout(() => setSeekFeedback(null), 900);
    };

    const seek = (sec: number) => {
        const v = videoRef.current;
        if (!v) return;

        v.currentTime = Math.max(0, v.currentTime + sec);
        showSeek(sec);
    };

    // PROGRESS CLICK
    const onProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const v = videoRef.current;
        if (!v || !duration) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;

        v.currentTime = ratio * duration;
        setTime(ratio * duration);
    };

    // TIME UPDATE
    const onTime = () => {
        const v = videoRef.current;
        if (!v) return;
        setTime(v.currentTime || 0);
        setDuration(v.duration || 0);
    };

    // NAV
    const goTo = (i: number) => {
        if (i < 0 || i >= movies.length) return;
        navigate(`/watch?url=${encodeURIComponent(movies[i].streamUrl)}`);
    };

    const next = () => goTo(index + 1);
    const prev = () => goTo(index - 1);

    // FULLSCREEN (MOVED TO RIGHT BOTTOM UI ONLY)
    const toggleFullscreen = async () => {
        const el = document.documentElement;

        if (!document.fullscreenElement) {
            await el.requestFullscreen();
            setIsFullscreen(true);
        } else {
            await document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    // KEYBOARD
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            resetUI();

            switch (e.key) {
                case " ":
                case "Enter":
                    e.preventDefault();
                    togglePlay();
                    break;
                case "ArrowRight":
                    seek(10);
                    break;
                case "ArrowLeft":
                    seek(-10);
                    break;
                case "ArrowUp":
                    prev();
                    break;
                case "ArrowDown":
                    next();
                    break;
                case "f":
                    toggleFullscreen();
                    break;
            }
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [movies, index]);

    // FORMAT TIME
    const fmt = (t: number) => {
        if (!t || isNaN(t)) return "00:00";

        const h = Math.floor(t / 3600);
        const m = Math.floor((t % 3600) / 60);
        const s = Math.floor(t % 60);

        return h
            ? `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
            : `${m}:${s.toString().padStart(2, "0")}`;
    };

    const progress = duration ? (time / duration) * 100 : 0;

    if (!movie) {
        return (
            <div className="h-screen flex items-center justify-center bg-black text-white">
                Loading...
            </div>
        );
    }

    return (
        <div
            onMouseMove={resetUI}
            className="relative w-screen h-screen bg-black overflow-hidden"
        >
            {/* VIDEO */}
            <video
                ref={videoRef}
                src={movie.streamUrl}
                autoPlay
                playsInline
                onTimeUpdate={onTime}
                onLoadedMetadata={onTime}
                className="w-full h-full object-contain bg-black"
            />

            {/* SEEK FEEDBACK */}
            {seekFeedback && (
                <div className="absolute inset-0 flex items-center justify-between px-10 pointer-events-none text-white text-3xl font-bold">
                    <div>
                        {seekFeedback.direction === "left" && (
                            <div className="bg-black/60 px-5 py-2 rounded-xl backdrop-blur">
                                ⟵ {seekFeedback.value}s
                            </div>
                        )}
                    </div>

                    <div>
                        {seekFeedback.direction === "right" && (
                            <div className="bg-black/60 px-5 py-2 rounded-xl backdrop-blur">
                                {seekFeedback.value}s ⟶
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* UI */}
            <div className={`absolute inset-0 transition-opacity duration-300 ${showUI ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}>

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/70" />

                {/* TITLE */}
                <div className="absolute top-0 left-0 right-0 p-6">
                    <h1 className="text-white text-2xl font-semibold">
                        {movie.name}
                    </h1>
                </div>

                {/* CONTROLS */}
                <div className="absolute bottom-0 left-0 right-0 p-6">

                    {/* PROGRESS */}
                    <div
                        onClick={onProgressClick}
                        className="group w-full h-1 hover:h-3 transition-all bg-white/20 rounded-full cursor-pointer"
                    >
                        <div
                            className="h-full bg-red-600 transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    {/* TIME */}
                    <div className="flex justify-between text-xs text-white/70 mt-2">
                        <span>{fmt(time)}</span>
                        <span>{fmt(duration)}</span>
                    </div>

                    {/* CENTER CONTROLS */}
                    <div className="flex items-center justify-center gap-4 mt-5">

                        <button onClick={prev} className="btn">⏮</button>
                        <button onClick={() => seek(-10)} className="seek">-10</button>

                        <button onClick={togglePlay} className="btn play">
                            {isPlaying ? "⏸" : "▶"}
                        </button>

                        <button onClick={() => seek(10)} className="seek">+10</button>
                        <button onClick={next} className="btn">⏭</button>

                    </div>
                </div>

                {/* FULLSCREEN (BOTTOM RIGHT FIXED) */}
                <button
                    onClick={toggleFullscreen}
                    className="fullscreen"
                >
                    ⛶
                </button>
            </div>

            {/* STYLES */}
            <style>{`
                .btn {
                    width: 55px;
                    height: 55px;
                    border-radius: 50%;
                    border: none;
                    background: rgba(255,255,255,0.12);
                    color: white;
                    font-size: 18px;
                    backdrop-filter: blur(10px);
                    transition: 0.2s;
                }

                .btn:hover {
                    transform: scale(1.12);
                    background: #e50914;
                }

                .play {
                    width: 80px;
                    height: 80px;
                    font-size: 28px;
                    background: #e50914;
                }

                .seek {
                    padding: 10px 16px;
                    border-radius: 999px;
                    border: none;
                    background: rgba(255,255,255,0.12);
                    color: white;
                    font-size: 14px;
                    backdrop-filter: blur(10px);
                    transition: 0.2s;
                }

                .seek:hover {
                    transform: scale(1.1);
                    background: #e50914;
                }

                .fullscreen {
                    position: absolute;
                    bottom: 18px;
                    right: 18px;
                    width: 50px;
                    height: 50px;
                    border-radius: 12px;
                    border: none;
                    background: rgba(255,255,255,0.12);
                    color: white;
                    font-size: 20px;
                    backdrop-filter: blur(12px);
                    transition: 0.2s;
                }

                .fullscreen:hover {
                    background: #e50914;
                    transform: scale(1.1);
                }
            `}</style>
        </div>
    );
}