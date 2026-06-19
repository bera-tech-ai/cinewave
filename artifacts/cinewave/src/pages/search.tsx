import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, X } from "lucide-react";
import { api } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

// wouter useLocation only gives pathname; read query from window.location.search
function useSearchQuery() {
  const [location] = useLocation();
  const [q, setQ] = useState(() => new URLSearchParams(window.location.search).get("q") ?? "");
  useEffect(() => {
    setQ(new URLSearchParams(window.location.search).get("q") ?? "");
  }, [location]);
  return q;
}

export default function Search() {
  const [, navigate] = useLocation();
  const urlQuery = useSearchQuery();
  const [input, setInput] = useState(urlQuery);

  useEffect(() => { setInput(urlQuery); }, [urlQuery]);

  const { data, isLoading } = useQuery({
    queryKey: ["search", urlQuery],
    queryFn: () => api.search.query(urlQuery),
    enabled: urlQuery.length > 0,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim()) navigate(`/search?q=${encodeURIComponent(input.trim())}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white pt-24 pb-16 px-6 sm:px-10 lg:px-16">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <SearchIcon className="text-amber-400" size={28} /> Search Movies
      </h1>

      <form onSubmit={handleSubmit} className="relative max-w-2xl mb-10">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Search by title, director, or genre..."
          className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 pl-14 text-white text-lg placeholder-gray-400 focus:outline-none focus:border-amber-400/50 focus:bg-white/15 transition-all"
          autoFocus
        />
        <SearchIcon size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
        {input && (
          <button type="button" onClick={() => { setInput(""); navigate("/search"); }} className="absolute right-14 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        )}
        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-amber-400 hover:bg-amber-300 text-black font-bold rounded-xl px-3 py-1.5 text-sm transition-colors">
          Search
        </button>
      </form>

      {!urlQuery && (
        <div className="text-center py-24 text-gray-500">
          <SearchIcon size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">Start typing to search for movies</p>
        </div>
      )}

      {urlQuery && isLoading && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-gray-800/60 animate-pulse" />
          ))}
        </div>
      )}

      {urlQuery && data && (
        <>
          <p className="text-gray-400 text-sm mb-6">
            {data.total} result{data.total !== 1 ? "s" : ""} for <span className="text-white font-medium">"{data.query}"</span>
          </p>
          {data.results.length === 0 ? (
            <div className="text-center py-24 text-gray-400">
              <SearchIcon size={48} className="mx-auto mb-4 opacity-30" />
              <p>No movies found for "{urlQuery}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
              {data.results.map(movie => (
                <div key={movie.id} className="flex justify-center">
                  <MovieCard movie={movie} size="sm" />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
