import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Play, Info, Star, ChevronLeft, ChevronRight, TrendingUp, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api, type Movie } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

function HeroSlide({ movie }: { movie: Movie }) {
  const [imgErr, setImgErr] = useState(false);
  return (
    <div className="relative w-full h-[70vh] min-h-[500px] flex items-end">
      {!imgErr ? (
        <img
          src={movie.backdrop_url}
          alt={movie.title}
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setImgErr(true)}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0d1a] via-[#0a0d1a]/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d1a] via-transparent to-[#0a0d1a]/20" />
      <div className="relative z-10 px-6 sm:px-10 lg:px-16 pb-16 max-w-2xl">
        <div className="flex flex-wrap gap-2 mb-3">
          {movie.genres?.slice(0, 3).map(g => (
            <span key={g} className="text-xs bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-full px-2.5 py-0.5 font-medium">{g}</span>
          ))}
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight mb-3 drop-shadow-2xl">{movie.title}</h1>
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-300">
          <div className="flex items-center gap-1.5">
            <Star size={14} className="text-amber-400 fill-amber-400" />
            <span className="font-semibold text-white">{Number(movie.rating || 0).toFixed(1)}</span>
          </div>
          <span className="text-gray-500">·</span>
          <span>{movie.year}</span>
          <span className="text-gray-500">·</span>
          <span>{Math.floor(movie.duration_minutes / 60)}h {movie.duration_minutes % 60}m</span>
        </div>
        <p className="text-gray-300 text-sm leading-relaxed mb-6 line-clamp-3">{movie.description}</p>
        <div className="flex gap-3">
          <Link href={`/watch/${movie.id}`} className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-black font-bold px-6 py-2.5 rounded-full transition-all hover:scale-105 shadow-lg shadow-amber-500/30 text-sm">
            <Play size={16} className="fill-black" /> Watch Now
          </Link>
          <Link href={`/movie/${movie.id}`} className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-semibold px-6 py-2.5 rounded-full transition-all backdrop-blur-sm border border-white/20 text-sm">
            <Info size={16} /> More Info
          </Link>
        </div>
      </div>
    </div>
  );
}

function MovieRow({ title, movies, icon }: { title: string; movies: Movie[]; icon?: React.ReactNode }) {
  const ref = { current: null as HTMLDivElement | null };
  const scroll = (dir: "left" | "right") => {
    if (ref.current) ref.current.scrollBy({ left: dir === "right" ? 300 : -300, behavior: "smooth" });
  };

  if (!movies.length) return null;
  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4 px-6 sm:px-10 lg:px-16">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          {icon}<span>{title}</span>
        </h2>
        <div className="flex gap-1.5">
          <button onClick={() => scroll("left")} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors border border-white/10">
            <ChevronLeft size={15} />
          </button>
          <button onClick={() => scroll("right")} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors border border-white/10">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto scrollbar-hide px-6 sm:px-10 lg:px-16 pb-2">
        {movies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
      </div>
    </section>
  );
}

export default function Home() {
  const [heroIdx, setHeroIdx] = useState(0);

  const { data: trendingData } = useQuery({ queryKey: ["trending"], queryFn: api.movies.trending });
  const { data: topRatedData } = useQuery({ queryKey: ["movies", "rating"], queryFn: () => api.movies.list({ sort: "rating", limit: "20" }) });
  const { data: recentData } = useQuery({ queryKey: ["movies", "year"], queryFn: () => api.movies.list({ sort: "year", limit: "20" }) });

  const trendingMovies = trendingData?.movies ?? [];
  const topRated = topRatedData?.movies ?? [];
  const recent = recentData?.movies ?? [];

  const heroMovies = trendingMovies.slice(0, 5);

  useEffect(() => {
    if (heroMovies.length < 2) return;
    const t = setInterval(() => setHeroIdx(i => (i + 1) % heroMovies.length), 8000);
    return () => clearInterval(t);
  }, [heroMovies.length]);

  const currentHero = heroMovies[heroIdx];

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white">
      {/* Hero */}
      {currentHero && (
        <div className="relative">
          <HeroSlide movie={currentHero} />
          {heroMovies.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
              {heroMovies.map((_, i) => (
                <button key={i} onClick={() => setHeroIdx(i)} className={`h-1 rounded-full transition-all ${i === heroIdx ? "bg-amber-400 w-6" : "bg-white/30 w-2"}`} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rows */}
      <div className="pt-8">
        <MovieRow title="Trending Now" movies={trendingMovies} icon={<TrendingUp size={18} className="text-amber-400" />} />
        <MovieRow title="Top Rated" movies={topRated} icon={<Star size={18} className="text-amber-400" />} />
        <MovieRow title="New Releases" movies={recent} icon={<Sparkles size={18} className="text-amber-400" />} />
      </div>
    </div>
  );
}
