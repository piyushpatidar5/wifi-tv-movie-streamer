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
    const lastTapRef = useRef<{ time: number; side: "left" | "right" | null }>({ time: 0, side: null });

    // Track sequential fast taps/clicks to accumulate seek times cleanly
    const seekStepRef = useRef(10);
    const seekDirectionRef = useRef<"left" | "right" | null>(null);
    const seekResetTimer = useRef<any>(null);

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

    // FORCE RENDER ON SEEK STEP CHANGES (Keeps button UI values in sync)
    const [, forceUpdate] = useState({});

    // LOAD MOVIES
    useEffect(() => {
        axios.get(`${API}/api/videos`).then(res => setMovies(res.data));
    }, []);

    // CURRENT MOVIE
    const index = useMemo(() => {
        return movies.findIndex(m => m.streamUrl === currentUrl || m.url === currentUrl);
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

    // SEEK FEEDBACK OSD
    const showSeek = (sec: number) => {
        const direction = sec >= 0 ? "right" : "left";

        setSeekFeedback(prev => {
            const current = prev?.value ?? 0;
            return {
                value: current + Math.abs(sec),
                direction
            };
        });

        clearTimeout(seekTimer.current);
        seekTimer.current = setTimeout(() => setSeekFeedback(null), 900);
    };

    // ACCELERATION ENGINE (+10, +20, +30...)
    const seek = (sec: number) => {
        const v = videoRef.current;
        if (!v) return;

        resetUI();
        const direction = sec >= 0 ? "right" : "left";

        if (seekDirectionRef.current !== direction) {
            seekStepRef.current = 10;
            seekDirectionRef.current = direction;
        }

        clearTimeout(seekResetTimer.current);

        const currentStep = seekStepRef.current;

        // Apply shift calculation straight to timeline
        v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + (direction === "right" ? 10 : -10)));

        // Send step magnitude calculation to feedback visual overlay bubble
        showSeek(direction === "right" ? currentStep : -currentStep);

        // Pile on +10 value increment rules for the next fast click sequence
        seekStepRef.current += 10;
        forceUpdate({}); // Forces buttons to update their display values instantly

        // Reset accumulation back down to 10s base if active clicking stops for 800ms
        seekResetTimer.current = setTimeout(() => {
            seekStepRef.current = 10;
            seekDirectionRef.current = null;
            forceUpdate({});
        }, 800);
    };

    // SCREEN TOUCH DOUBLE-TAP OVERLAY CHANNELS
    const handleScreenTouch = (side: "left" | "right") => {
        const now = Date.now();
        const DOUBLE_TAP_DELAY = 350;

        if (lastTapRef.current.side === side && (now - lastTapRef.current.time) < DOUBLE_TAP_DELAY) {
            seek(side === "right" ? 10 : -10);
        } else {
            resetUI();
        }

        lastTapRef.current = { time: now, side };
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

    // NAVIGATION
    const goTo = (i: number) => {
        if (i < 0 || i >= movies.length) return;
        const targetUrl = movies[i].streamUrl || movies[i].url;
        navigate(`/watch?url=${encodeURIComponent(targetUrl)}`);
    };

    const next = () => goTo(index + 1);
    const prev = () => goTo(index - 1);

    // FULLSCREEN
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

    // KEYBOARD CONTROLS
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            switch (e.key) {
                case " ":
                case "Enter":
                    e.preventDefault();
                    togglePlay();
                    break;
                case "ArrowRight":
                    e.preventDefault();
                    seek(10);
                    break;
                case "ArrowLeft":
                    e.preventDefault();
                    seek(-10);
                    break;
                case "ArrowUp":
                    e.preventDefault();
                    prev();
                    break;
                case "ArrowDown":
                    e.preventDefault();
                    next();
                    break;
                case "f":
                    e.preventDefault();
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
            className="relative w-screen h-screen bg-black overflow-hidden select-none"
        >
            {/* VIDEO */}
            <video
                ref={videoRef}
                src={movie.streamUrl || movie.url}
                autoPlay
                playsInline
                onTimeUpdate={onTime}
                onLoadedMetadata={onTime}
                className="w-full h-full object-contain bg-black"
            />

            {/* TOUCH ACTION LAYERS FOR DEVISE TAPPING */}
            <div className="absolute inset-y-0 left-0 w-1/2 bg-transparent z-10" onClick={() => handleScreenTouch("left")} />
            <div className="absolute inset-y-0 right-0 w-1/2 bg-transparent z-10" onClick={() => handleScreenTouch("right")} />

            {/* SEEK FEEDBACK ACCUMULATING DISPLAY */}
            {seekFeedback && (
                <div className="absolute inset-0 flex items-center justify-between px-10 pointer-events-none text-white text-3xl font-bold z-30">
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

            {/* UI SYSTEM LAYERS */}
            <div className={`absolute inset-0 transition-opacity duration-300 z-20 ${showUI ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/70" />

                {/* TITLE */}
                <div className="absolute top-0 left-0 right-0 p-6">
                    <h1 className="text-white text-2xl font-semibold">
                        {movie.title || movie.name}
                    </h1>
                </div>

                {/* CONTROLS AREA */}
                <div className="absolute bottom-0 left-0 right-0 p-6 pointer-events-auto">
                    {/* PROGRESS TIMELINE ELEMENT */}
                    <div
                        onClick={onProgressClick}
                        className="group w-full h-1 hover:h-3 transition-all bg-white/20 rounded-full cursor-pointer"
                    >
                        <div
                            className="h-full bg-red-600 transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    {/* TIMELINE TIMER TEXTS */}
                    <div className="flex justify-between text-xs text-white/70 mt-2">
                        <span>{fmt(time)}</span>
                        <span>{fmt(duration)}</span>
                    </div>

                    {/* HUD COMPONENT BUTTON INTERFACE */}
                    <div className="flex items-center justify-center gap-4 mt-5">
                        <button onClick={prev} className="btn">⏮</button>
                        
                        {/* Dynamic Backwards Step Display */}
                        <button onClick={() => seek(-10)} className="seek">
                            -{seekDirectionRef.current === "left" ? seekStepRef.current : 10}s ⏪
                        </button>

                        <button onClick={togglePlay} className="btn play">
                            {isPlaying ? "⏸" : "▶"}
                        </button>

                        {/* Dynamic Forward Step Display */}
                        <button onClick={() => seek(10)} className="seek">
                            ⏩ +{seekDirectionRef.current === "right" ? seekStepRef.current : 10}s
                        </button>

                        <button onClick={next} className="btn">⏭</button>
                    </div>
                </div>

                {/* FULLSCREEN BOX SHORTCUT */}
                <button onClick={toggleFullscreen} className="fullscreen">⛶</button>
            </div>

            {/* LOCAL SCOPED DESIGNS */}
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
                    cursor: pointer;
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
                    cursor: pointer;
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
                    cursor: pointer;
                }
                .fullscreen:hover {
                    background: #e50914;
                    transform: scale(1.1);
                }
            `}</style>
        </div>
    );
}