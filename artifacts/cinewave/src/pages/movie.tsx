import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Play, Bookmark, BookmarkCheck, Star, Clock, Globe, ChevronLeft, Send } from "lucide-react";
import { api } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {Array.from({ length: 10 }).map((_, i) => (
        <button
          key={i}
          onMouseEnter={() => setHovered(i + 1)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(i + 1)}
          className="transition-transform hover:scale-110"
        >
          <Star
            size={18}
            className={`transition-colors ${i < (hovered || value) ? "text-amber-400 fill-amber-400" : "text-gray-600"}`}
          />
        </button>
      ))}
    </div>
  );
}

export default function MovieDetail() {
  const [, params] = useRoute("/movie/:id");
  const id = params?.id ?? "";
  const qc = useQueryClient();
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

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

  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => api.reviews.get(id),
    enabled: !!id,
  });

  const { data: wlData } = useQuery({
    queryKey: ["watchlist-check", id],
    queryFn: () => api.watchlist.check(id),
    enabled: !!id,
  });

  const inWatchlist = wlData?.inWatchlist ?? false;

  const toggleWatchlist = useMutation({
    mutationFn: () => inWatchlist ? api.watchlist.remove(id) : api.watchlist.add(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["watchlist-check", id] });
      qc.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });

  const submitReview = useMutation({
    mutationFn: () => api.reviews.post(id, reviewRating, reviewText),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reviews", id] });
      setReviewRating(0);
      setReviewText("");
    },
  });

  if (isLoading) return (
    <div className="min-h-screen bg-[#0a0d1a] flex items-center justify-center">
      <div className="w-12 h-12 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
    </div>
  );

  if (!movie) return (
    <div className="min-h-screen bg-[#0a0d1a] flex items-center justify-center text-white">
      Movie not found
    </div>
  );

  const related = relatedData?.movies ?? [];
  const reviews = reviewsData ?? [];

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white">
      {/* Backdrop */}
      <div className="relative h-[50vh] min-h-[350px]">
        <img src={movie.backdrop_url} alt={movie.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d1a] via-[#0a0d1a]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0d1a]/80 to-transparent" />
        <Link href="/" className="absolute top-20 left-6 sm:left-10 lg:left-16 flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm">
          <ChevronLeft size={18} /> Back
        </Link>
      </div>

      {/* Content */}
      <div className="px-6 sm:px-10 lg:px-16 -mt-32 relative z-10 pb-16">
        <div className="flex flex-col md:flex-row gap-8 mb-10">
          {/* Poster */}
          <div className="flex-shrink-0 w-40 md:w-48 rounded-2xl overflow-hidden shadow-2xl shadow-black/60 border border-white/10">
            <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover" />
          </div>

          {/* Info */}
          <div className="flex-1 pt-4 md:pt-16">
            <div className="flex flex-wrap gap-2 mb-3">
              {movie.genres?.map(g => (
                <span key={g} className="text-xs bg-amber-400/15 text-amber-300 border border-amber-400/25 rounded-full px-2.5 py-0.5">{g}</span>
              ))}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{movie.title}</h1>
            <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-gray-300">
              <div className="flex items-center gap-1.5">
                <Star size={14} className="text-amber-400 fill-amber-400" />
                <span className="font-semibold text-white">{Number(movie.rating || 0).toFixed(1)}</span>
                <span className="text-gray-500">({movie.vote_count?.toLocaleString()} votes)</span>
              </div>
              <span className="text-gray-600">·</span>
              <span>{movie.year}</span>
              <span className="text-gray-600">·</span>
              <span className="flex items-center gap-1"><Clock size={12} />{Math.floor(movie.duration_minutes / 60)}h {movie.duration_minutes % 60}m</span>
              <span className="text-gray-600">·</span>
              <span className="flex items-center gap-1 uppercase text-xs font-medium"><Globe size={12} />{movie.language}</span>
            </div>
            <p className="text-gray-300 leading-relaxed mb-6 max-w-2xl">{movie.description}</p>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mb-6">
              <Link href={`/watch/${movie.id}`} className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-black font-bold px-6 py-2.5 rounded-full transition-all hover:scale-105 shadow-lg shadow-amber-500/30">
                <Play size={16} className="fill-black" /> Watch Now
              </Link>
              <button
                onClick={() => toggleWatchlist.mutate()}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold transition-all border ${inWatchlist ? "bg-amber-400/20 border-amber-400/40 text-amber-400 hover:bg-amber-400/30" : "bg-white/10 border-white/20 text-white hover:bg-white/20"}`}
              >
                {inWatchlist ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                {inWatchlist ? "Saved" : "Save"}
              </button>
            </div>

            {/* Credits */}
            {movie.director && (
              <div className="text-sm text-gray-400">
                <span className="text-gray-500">Director:</span> <span className="text-white">{movie.director}</span>
              </div>
            )}
            {movie.cast_members?.length > 0 && (
              <div className="text-sm text-gray-400 mt-1">
                <span className="text-gray-500">Cast:</span> <span className="text-white">{movie.cast_members.slice(0, 4).join(", ")}</span>
              </div>
            )}
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-bold text-white mb-5">More Like This</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {related.map(m => <MovieCard key={m.id} movie={m} />)}
            </div>
          </section>
        )}

        {/* Reviews */}
        <section className="max-w-2xl">
          <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
            <Star size={18} className="text-amber-400" /> Reviews ({reviews.length})
          </h2>

          {/* Write review */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6">
            <h3 className="text-white font-medium mb-3">Write a Review</h3>
            <div className="mb-3">
              <p className="text-gray-400 text-sm mb-2">Your rating</p>
              <StarRating value={reviewRating} onChange={setReviewRating} />
            </div>
            <textarea
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              placeholder="Share your thoughts about this movie..."
              className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-amber-400/40 resize-none h-24"
            />
            <button
              onClick={() => reviewRating > 0 && submitReview.mutate()}
              disabled={reviewRating === 0 || submitReview.isPending}
              className="mt-3 flex items-center gap-2 bg-amber-400/20 hover:bg-amber-400/30 text-amber-400 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-amber-400/20"
            >
              <Send size={13} /> {submitReview.isPending ? "Submitting..." : "Submit Review"}
            </button>
          </div>

          {/* Reviews list */}
          {reviews.length === 0 ? (
            <p className="text-gray-500 text-sm">No reviews yet. Be the first!</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((review: any) => (
                <div key={review.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                        {review.user_id.slice(0, 1).toUpperCase()}
                      </div>
                      <span className="text-white text-sm font-medium">{review.user_id}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star size={12} className="text-amber-400 fill-amber-400" />
                      <span className="text-white text-sm font-semibold">{review.rating}/10</span>
                    </div>
                  </div>
                  {review.content && <p className="text-gray-300 text-sm leading-relaxed">{review.content}</p>}
                  <p className="text-gray-600 text-xs mt-2">{new Date(review.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
