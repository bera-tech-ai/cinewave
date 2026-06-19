import { useQuery } from "@tanstack/react-query";
import { Bookmark, Play } from "lucide-react";
import { Link } from "wouter";
import { api } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

export default function Watchlist() {
  const { data: movies = [], isLoading } = useQuery({
    queryKey: ["watchlist"],
    queryFn: api.watchlist.get,
  });

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white pt-24 pb-16 px-6 sm:px-10 lg:px-16">
      <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
        <Bookmark className="text-amber-400" size={28} /> My Watchlist
      </h1>
      <p className="text-gray-400 mb-8">{movies.length} movie{movies.length !== 1 ? "s" : ""} saved</p>

      {isLoading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-gray-800/60 animate-pulse" />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-32">
          <Bookmark size={64} className="mx-auto mb-4 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-300 mb-2">Your watchlist is empty</h2>
          <p className="text-gray-500 mb-6">Add movies to watch them later</p>
          <Link href="/browse" className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-black font-bold px-6 py-2.5 rounded-full transition-all">
            <Play size={16} className="fill-black" /> Browse Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {movies.map((movie: any) => (
            <div key={movie.id} className="flex justify-center">
              <MovieCard movie={movie} size="sm" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
