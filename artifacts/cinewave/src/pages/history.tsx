import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, Play, Trash2, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { api, type WatchHistory } from "@/lib/api";

function HistoryItem({ item }: { item: WatchHistory }) {
  const qc = useQueryClient();
  const remove = useMutation({
    mutationFn: () => api.history.remove(item.movie_id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["history"] }),
  });

  const progress = item.duration_minutes > 0 ? Math.min(100, (item.progress_seconds / (item.duration_minutes * 60)) * 100) : 0;

  return (
    <div className="flex gap-4 bg-white/5 hover:bg-white/8 border border-white/10 rounded-xl p-3 transition-colors group">
      <Link href={`/watch/${item.movie_id}`} className="relative flex-shrink-0 w-28 aspect-[2/3] rounded-lg overflow-hidden">
        <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Play size={24} className="text-white fill-white" />
        </div>
        {item.completed && (
          <div className="absolute top-1.5 right-1.5 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <CheckCircle2 size={14} className="text-white" />
          </div>
        )}
        {progress > 0 && !item.completed && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
            <div className="h-full bg-amber-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
      </Link>
      <div className="flex-1 min-w-0 py-1">
        <Link href={`/movie/${item.movie_id}`} className="text-white font-semibold hover:text-amber-400 transition-colors line-clamp-1">{item.title}</Link>
        <div className="flex items-center gap-2 mt-1 text-gray-400 text-xs">
          {item.completed ? (
            <span className="text-green-400 flex items-center gap-1"><CheckCircle2 size={11} /> Completed</span>
          ) : (
            <span>{Math.round(item.progress_seconds / 60)}m watched</span>
          )}
          <span>·</span>
          <span className="flex items-center gap-1"><Clock size={10} />{new Date(item.updated_at).toLocaleDateString()}</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {item.genres?.slice(0, 2).map(g => (
            <span key={g} className="text-[10px] bg-white/8 text-gray-300 rounded px-1.5 py-0.5 border border-white/10">{g}</span>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          <Link href={`/watch/${item.movie_id}`} className="flex items-center gap-1.5 text-xs bg-amber-400/20 hover:bg-amber-400/30 text-amber-400 px-3 py-1.5 rounded-lg transition-colors border border-amber-400/20">
            <Play size={11} className="fill-amber-400" /> {item.completed ? "Rewatch" : "Continue"}
          </Link>
          <button
            onClick={() => remove.mutate()}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-400/10 transition-colors border border-transparent hover:border-red-400/20"
          >
            <Trash2 size={11} /> Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export default function History() {
  const { data: history = [], isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: api.history.get,
  });

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white pt-24 pb-16 px-6 sm:px-10 lg:px-16 max-w-4xl">
      <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
        <Clock className="text-amber-400" size={28} /> Watch History
      </h1>
      <p className="text-gray-400 mb-8">{history.length} movie{history.length !== 1 ? "s" : ""} watched</p>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-gray-800/60 animate-pulse" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-32">
          <Clock size={64} className="mx-auto mb-4 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-300 mb-2">No watch history yet</h2>
          <p className="text-gray-500 mb-6">Movies you watch will appear here</p>
          <Link href="/browse" className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-black font-bold px-6 py-2.5 rounded-full transition-all">
            <Play size={16} className="fill-black" /> Browse Movies
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map(item => <HistoryItem key={item.id} item={item} />)}
        </div>
      )}
    </div>
  );
}
