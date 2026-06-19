import { useQuery } from "@tanstack/react-query";
import { User, Bookmark, Clock, Star, Film, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { api, USER_ID } from "@/lib/api";

export default function Profile() {
  const { data: watchlist = [] } = useQuery({ queryKey: ["watchlist"], queryFn: api.watchlist.get });
  const { data: history = [] } = useQuery({ queryKey: ["history"], queryFn: api.history.get });

  const completed = history.filter((h: any) => h.completed).length;
  const watchedHours = Math.round(history.reduce((acc: number, h: any) => acc + (h.progress_seconds || 0), 0) / 3600);
  const avgRating = history.length > 0 ? "—" : "—";

  const stats = [
    { icon: Bookmark, label: "Watchlist", value: watchlist.length, color: "text-amber-400", bg: "bg-amber-400/10", link: "/watchlist" },
    { icon: Clock, label: "Hours Watched", value: watchedHours, color: "text-blue-400", bg: "bg-blue-400/10", link: "/history" },
    { icon: Film, label: "Movies Finished", value: completed, color: "text-green-400", bg: "bg-green-400/10", link: "/history" },
    { icon: TrendingUp, label: "Total Watched", value: history.length, color: "text-purple-400", bg: "bg-purple-400/10", link: "/history" },
  ];

  const recentHistory = (history as any[]).slice(0, 4);
  const recentWatchlist = (watchlist as any[]).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white pt-24 pb-16 px-6 sm:px-10 lg:px-16 max-w-5xl">
      {/* Profile header */}
      <div className="flex items-center gap-5 mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl shadow-amber-500/30">
          <User size={36} className="text-black" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Guest Viewer</h1>
          <p className="text-gray-400 text-sm mt-0.5">ID: {USER_ID}</p>
          <div className="flex items-center gap-1 mt-1">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-green-400 text-xs">Online</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
        {stats.map(({ icon: Icon, label, value, color, bg, link }) => (
          <Link key={label} href={link} className={`${bg} border border-white/10 rounded-2xl p-4 hover:border-white/20 transition-all group`}>
            <div className={`${color} mb-2`}><Icon size={22} /></div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-gray-400 text-sm mt-0.5">{label}</div>
          </Link>
        ))}
      </div>

      {/* Recently watched */}
      {recentHistory.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2"><Clock size={18} className="text-amber-400" /> Recently Watched</h2>
            <Link href="/history" className="text-sm text-amber-400 hover:text-amber-300">View all</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {recentHistory.map((item: any) => (
              <Link key={item.id} href={`/watch/${item.movie_id}`} className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-800">
                <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <p className="absolute bottom-2 left-2 right-2 text-white text-xs font-medium line-clamp-2">{item.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Watchlist preview */}
      {recentWatchlist.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2"><Bookmark size={18} className="text-amber-400" /> Saved Movies</h2>
            <Link href="/watchlist" className="text-sm text-amber-400 hover:text-amber-300">View all</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {recentWatchlist.map((movie: any) => (
              <Link key={movie.id} href={`/movie/${movie.id}`} className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-800">
                <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <p className="absolute bottom-2 left-2 right-2 text-white text-xs font-medium line-clamp-2">{movie.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recentHistory.length === 0 && recentWatchlist.length === 0 && (
        <div className="text-center py-20">
          <Film size={64} className="mx-auto mb-4 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-300 mb-2">Start your journey</h2>
          <p className="text-gray-500 mb-6">Your activity will appear here once you start watching</p>
          <Link href="/browse" className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-black font-bold px-6 py-2.5 rounded-full transition-all">
            <Film size={16} /> Browse Movies
          </Link>
        </div>
      )}
    </div>
  );
}
