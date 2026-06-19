import { useEffect, useRef, useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ChevronLeft, Play, Pause, Volume2, VolumeX, Maximize, Settings, AlertTriangle } from "lucide-react";
import Hls from "hls.js";
import { api } from "@/lib/api";

function VideoPlayer({ src, movieId, duration }: { src: string; movieId: string; duration: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [hlsError, setHlsError] = useState(false);
  const controlTimeout = useRef<ReturnType<typeof setTimeout>>();

  const updateHistory = useMutation({
    mutationFn: (secs: number) => api.history.update(movieId, secs, secs >= duration * 60 * 0.9),
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: false, lowLatencyMode: false });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) setHlsError(true);
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
    } else {
      video.src = src;
    }

    return () => { hlsRef.current?.destroy(); };
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      setProgress(video.duration ? (video.currentTime / video.duration) * 100 : 0);
      if (Math.round(video.currentTime) % 30 === 0 && video.currentTime > 5) {
        updateHistory.mutate(Math.round(video.currentTime));
      }
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    return () => { video.removeEventListener("timeupdate", onTimeUpdate); video.removeEventListener("play", onPlay); video.removeEventListener("pause", onPause); };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); } else { v.pause(); }
    showControlsTemp();
  };

  const showControlsTemp = () => {
    setShowControls(true);
    clearTimeout(controlTimeout.current);
    controlTimeout.current = setTimeout(() => setShowControls(false), 3000);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration;
  };

  const fullscreen = () => containerRef.current?.requestFullscreen?.();

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black group cursor-pointer rounded-2xl overflow-hidden shadow-2xl shadow-black/60"
      onMouseMove={showControlsTemp}
      onClick={togglePlay}
    >
      <video ref={videoRef} className="w-full h-full object-contain" playsInline />

      {hlsError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <div className="text-center text-white">
            <AlertTriangle size={40} className="mx-auto mb-3 text-amber-400" />
            <p className="font-semibold">Stream unavailable</p>
            <p className="text-gray-400 text-sm mt-1">This is a demo stream — try refreshing</p>
          </div>
        </div>
      )}

      {/* Center play */}
      {!playing && !hlsError && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-20 h-20 bg-amber-400/90 rounded-full flex items-center justify-center shadow-xl shadow-amber-500/40">
            <Play size={36} className="text-black fill-black ml-1" />
          </div>
        </div>
      )}

      {/* Controls */}
      <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent px-4 pb-4 pt-10 transition-opacity duration-300 ${showControls ? "opacity-100" : "opacity-0"}`}>
        {/* Progress */}
        <div className="mb-3 cursor-pointer" onClick={e => { e.stopPropagation(); seek(e); }}>
          <div className="h-1 bg-white/20 rounded-full hover:h-1.5 transition-all">
            <div className="h-full bg-amber-400 rounded-full relative" style={{ width: `${progress}%` }}>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-amber-400 rounded-full shadow" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-white text-sm">
          <div className="flex items-center gap-3">
            <button onClick={e => { e.stopPropagation(); togglePlay(); }} className="hover:text-amber-400 transition-colors">
              {playing ? <Pause size={20} /> : <Play size={20} className="fill-white" />}
            </button>
            <button onClick={e => { e.stopPropagation(); const v = videoRef.current; if (v) { v.muted = !v.muted; setMuted(v.muted); } }} className="hover:text-amber-400 transition-colors">
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <span className="text-gray-300 text-xs">{fmt(currentTime)} / {fmt((duration || 0) * 60)}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={e => { e.stopPropagation(); }} className="hover:text-amber-400 transition-colors">
              <Settings size={16} />
            </button>
            <button onClick={e => { e.stopPropagation(); fullscreen(); }} className="hover:text-amber-400 transition-colors">
              <Maximize size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Watch() {
  const [, params] = useRoute("/watch/:id");
  const id = params?.id ?? "";

  const { data: movie, isLoading } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => api.movies.get(id),
    enabled: !!id,
  });

  const { data: relatedData } = useQuery({
    queryKey: ["related", id],
    queryFn: () => api.movies.related(id),
    enabled: !!id,
  });

  const incrementView = useMutation({ mutationFn: () => api.movies.view(id) });
  useEffect(() => { if (id) incrementView.mutate(); }, [id]);

  if (isLoading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="w-12 h-12 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
    </div>
  );

  if (!movie) return (
    <div className="min-h-screen bg-black flex items-center justify-center text-white">Movie not found</div>
  );

  const streamUrl = movie.sources?.[0]?.url ?? "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
  const related = relatedData?.movies ?? [];

  return (
    <div className="min-h-screen bg-[#06080f] text-white pt-16 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Back */}
        <div className="flex items-center gap-3 mb-4 pt-4">
          <Link href={`/movie/${id}`} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
            <ChevronLeft size={18} /> Back to Movie
          </Link>
          <span className="text-gray-600">·</span>
          <span className="text-white font-medium">{movie.title}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Player */}
          <div className="flex-1">
            <VideoPlayer src={streamUrl} movieId={id} duration={movie.duration_minutes} />
            <div className="mt-4">
              <h1 className="text-xl font-bold text-white">{movie.title} <span className="text-gray-500 font-normal text-base">({movie.year})</span></h1>
              <p className="text-gray-400 text-sm mt-1 line-clamp-2">{movie.description}</p>
            </div>

            {/* Sources selector */}
            {movie.sources && movie.sources.length > 1 && (
              <div className="mt-4">
                <p className="text-gray-400 text-sm mb-2">Available Sources:</p>
                <div className="flex gap-2 flex-wrap">
                  {movie.sources.map(s => (
                    <span key={s.id} className="text-xs bg-white/10 border border-white/20 text-white rounded-lg px-3 py-1.5">
                      {s.quality} · {s.source_name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar — Related */}
          {related.length > 0 && (
            <div className="lg:w-72 flex-shrink-0">
              <h3 className="text-base font-bold text-white mb-3">Up Next</h3>
              <div className="space-y-3">
                {related.slice(0, 8).map(m => (
                  <Link key={m.id} href={`/watch/${m.id}`} className="flex gap-3 group rounded-xl overflow-hidden hover:bg-white/5 p-2 transition-colors">
                    <div className="w-20 aspect-video flex-shrink-0 rounded-lg overflow-hidden bg-gray-800">
                      <img src={m.poster_url} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="flex-1 min-w-0 py-0.5">
                      <p className="text-white text-sm font-medium line-clamp-2 group-hover:text-amber-400 transition-colors">{m.title}</p>
                      <p className="text-gray-500 text-xs mt-1">{m.year} · {m.rating?.toFixed(1)}★</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
