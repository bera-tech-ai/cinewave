import { useState } from "react";
import { Link } from "wouter";
import { Star, Play, Bookmark, BookmarkCheck, Clock } from "lucide-react";
import type { Movie } from "@/lib/api";
import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

function formatRuntime(mins: number) {
  if (!mins) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

interface MovieCardProps {
  movie: Movie;
  size?: "sm" | "md" | "lg";
}

export function MovieCard({ movie, size = "md" }: MovieCardProps) {
  const qc = useQueryClient();
  const [imgErr, setImgErr] = useState(false);

  const { data: wlData } = useQuery({
    queryKey: ["watchlist-check", movie.id],
    queryFn: () => api.watchlist.check(movie.id),
    staleTime: 30000,
  });

  const inWatchlist = wlData?.inWatchlist ?? false;

  const toggle = useMutation({
    mutationFn: () => inWatchlist ? api.watchlist.remove(movie.id) : api.watchlist.add(movie.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["watchlist-check", movie.id] });
      qc.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });

  const sizeClasses = {
    sm: "w-36",
    md: "w-44 sm:w-48",
    lg: "w-52 sm:w-56",
  }[size];

  return (
    <div className={`${sizeClasses} flex-shrink-0 group relative`}>
      <Link href={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-800 shadow-xl shadow-black/40">
          {!imgErr ? (
            <img
              src={movie.poster_url}
              alt={movie.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImgErr(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-700 to-gray-900">
              <span className="text-gray-400 text-xs text-center px-2">{movie.title}</span>
            </div>
          )}
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="w-12 h-12 bg-amber-400 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/40 hover:scale-110 transition-transform">
              <Play size={20} className="text-black fill-black ml-0.5" />
            </div>
          </div>
          {/* Rating badge */}
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-md px-1.5 py-0.5">
            <Star size={10} className="text-amber-400 fill-amber-400" />
            <span className="text-white text-[11px] font-semibold">{Number(movie.rating || 0).toFixed(1)}</span>
          </div>
          {/* Watchlist btn */}
          <button
            onClick={e => { e.preventDefault(); toggle.mutate(); }}
            className="absolute top-2 right-2 w-7 h-7 bg-black/70 backdrop-blur-sm rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-amber-400/20"
          >
            {inWatchlist ? <BookmarkCheck size={13} className="text-amber-400" /> : <Bookmark size={13} className="text-white" />}
          </button>
        </div>
        <div className="mt-2.5 px-0.5">
          <p className="text-white text-sm font-medium line-clamp-1 group-hover:text-amber-400 transition-colors">{movie.title}</p>
          <div className="flex items-center gap-2 mt-0.5 text-gray-400 text-xs">
            <span>{movie.year}</span>
            {movie.duration_minutes > 0 && (
              <>
                <span className="text-gray-600">·</span>
                <span className="flex items-center gap-0.5"><Clock size={9} />{formatRuntime(movie.duration_minutes)}</span>
              </>
            )}
          </div>
          {movie.genres?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {movie.genres.slice(0, 2).map(g => (
                <span key={g} className="text-[10px] bg-white/8 text-gray-300 rounded px-1.5 py-0.5 border border-white/10">{g}</span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
