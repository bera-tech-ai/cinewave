const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api`;

export const USER_ID = "user_demo_001";

async function fetcher<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

export interface Movie {
  id: string;
  title: string;
  year: number;
  description: string;
  poster_url: string;
  backdrop_url: string;
  genres: string[];
  rating: number;
  vote_count: number;
  view_count: number;
  duration_minutes: number;
  language: string;
  director: string;
  cast_members: string[];
  is_trending: boolean;
  sources?: Source[];
}

export interface Source {
  id: string;
  movie_id: string;
  quality: string;
  source_type: string;
  url: string;
  source_name: string;
  is_active: boolean;
}

export interface WatchHistory {
  id: string;
  user_id: string;
  movie_id: string;
  title: string;
  poster_url: string;
  backdrop_url: string;
  duration_minutes: number;
  genres: string[];
  rating: number;
  progress_seconds: number;
  completed: boolean;
  updated_at: string;
}

export interface Review {
  id: string;
  user_id: string;
  movie_id: string;
  rating: number;
  content: string;
  created_at: string;
}

export const api = {
  movies: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return fetcher<{ movies: Movie[]; total: number }>(`/movies${qs}`);
    },
    trending: () => fetcher<{ movies: Movie[] }>("/movies/trending"),
    get: (id: string) => fetcher<Movie>(`/movies/${id}`),
    related: (id: string) => fetcher<{ movies: Movie[] }>(`/movies/${id}/related`),
    view: (id: string) => fetcher<void>(`/movies/${id}/view`, { method: "POST" }),
  },
  search: {
    query: (q: string, genre?: string) => {
      const params = new URLSearchParams({ q });
      if (genre) params.set("genre", genre);
      return fetcher<{ results: Movie[]; total: number; query: string }>(`/search?${params}`);
    },
  },
  genres: {
    list: () => fetcher<{ genres: { name: string; count: number }[] }>("/genres"),
    movies: (genre: string) => fetcher<{ movies: Movie[]; genre: string; total: number }>(`/genres/${encodeURIComponent(genre)}/movies`),
  },
  watchlist: {
    get: () => fetcher<Movie[]>(`/watchlist?userId=${USER_ID}`),
    add: (movieId: string) => fetcher<void>("/watchlist", { method: "POST", body: JSON.stringify({ userId: USER_ID, movieId }) }),
    remove: (movieId: string) => fetcher<void>(`/watchlist/${movieId}?userId=${USER_ID}`, { method: "DELETE" }),
    check: (movieId: string) => fetcher<{ inWatchlist: boolean }>(`/watchlist/check/${movieId}?userId=${USER_ID}`),
  },
  reviews: {
    get: (movieId: string) => fetcher<Review[]>(`/reviews?movieId=${movieId}`),
    post: (movieId: string, rating: number, content?: string) =>
      fetcher<void>("/reviews", { method: "POST", body: JSON.stringify({ userId: USER_ID, movieId, rating, content }) }),
  },
  history: {
    get: () => fetcher<WatchHistory[]>(`/history?userId=${USER_ID}`),
    update: (movieId: string, progressSeconds: number, completed?: boolean) =>
      fetcher<void>("/history", { method: "POST", body: JSON.stringify({ userId: USER_ID, movieId, progressSeconds, completed }) }),
    remove: (movieId: string) => fetcher<void>(`/history/${movieId}?userId=${USER_ID}`, { method: "DELETE" }),
  },
};
