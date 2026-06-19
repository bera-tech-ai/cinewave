import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal, Grid3X3, List } from "lucide-react";
import { api } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

const GENRES = [
  "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
  "Drama", "Family", "Fantasy", "History", "Horror", "Music",
  "Mystery", "Romance", "Science Fiction", "Thriller", "War", "Western"
];

const SORT_OPTIONS = [
  { value: "rating", label: "Top Rated" },
  { value: "year", label: "Newest" },
  { value: "views", label: "Most Viewed" },
  { value: "title", label: "A–Z" },
];

export default function Browse() {
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("rating");
  const [offset, setOffset] = useState(0);
  const LIMIT = 24;

  const { data, isLoading } = useQuery({
    queryKey: ["browse", genre, sort, offset],
    queryFn: () => api.movies.list({ ...(genre ? { genre } : {}), sort, limit: String(LIMIT), offset: String(offset) }),
  });

  const movies = data?.movies ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / LIMIT);
  const currentPage = Math.floor(offset / LIMIT) + 1;

  const handleGenre = (g: string) => { setGenre(g === genre ? "" : g); setOffset(0); };
  const handleSort = (s: string) => { setSort(s); setOffset(0); };

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white pt-24 pb-16 px-6 sm:px-10 lg:px-16">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <SlidersHorizontal className="text-amber-400" size={28} />
        Browse Movies
      </h1>

      {/* Genre filter */}
      <div className="mb-6">
        <p className="text-gray-400 text-sm mb-3 font-medium uppercase tracking-wider">Genre</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleGenre("")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${genre === "" ? "bg-amber-400 text-black border-amber-400" : "border-white/20 text-gray-300 hover:border-amber-400/50 hover:text-white"}`}
          >
            All
          </button>
          {GENRES.map(g => (
            <button
              key={g}
              onClick={() => handleGenre(g)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${genre === g ? "bg-amber-400 text-black border-amber-400" : "border-white/20 text-gray-300 hover:border-amber-400/50 hover:text-white"}`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-sm">Sort by:</span>
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => handleSort(opt.value)}
              className={`px-3 py-1 rounded-lg text-sm transition-all ${sort === opt.value ? "bg-amber-400/20 text-amber-400 border border-amber-400/30" : "text-gray-400 hover:text-white"}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <span className="text-gray-400 text-sm">{total} movies</span>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-gray-800/60 animate-pulse" />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-24 text-gray-400">No movies found for this filter.</div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {movies.map(movie => (
            <div key={movie.id} className="flex justify-center">
              <MovieCard movie={movie} size="sm" />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          <button onClick={() => setOffset(Math.max(0, offset - LIMIT))} disabled={offset === 0} className="px-4 py-2 rounded-lg bg-white/10 text-white disabled:opacity-30 hover:bg-white/20 transition-colors text-sm">
            Previous
          </button>
          <span className="text-gray-400 text-sm px-4">Page {currentPage} of {totalPages}</span>
          <button onClick={() => setOffset(offset + LIMIT)} disabled={currentPage >= totalPages} className="px-4 py-2 rounded-lg bg-white/10 text-white disabled:opacity-30 hover:bg-white/20 transition-colors text-sm">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
