import { Router } from "express";
import { query } from "../lib/db.js";

const router = Router();

const ALL_GENRES = [
  "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
  "Drama", "Family", "Fantasy", "History", "Horror", "Music",
  "Mystery", "Romance", "Science Fiction", "Thriller", "War", "Western"
];

router.get("/", async (_req, res) => {
  const rows = await query<{ genre: string; count: string }>(
    "SELECT unnest(genres) as genre, COUNT(*) as count FROM movies GROUP BY genre ORDER BY count DESC"
  );
  const genreCounts = Object.fromEntries(rows.map(r => [r.genre, parseInt(r.count)]));
  const genres = ALL_GENRES.map(name => ({ name, count: genreCounts[name] ?? 0 }));
  res.json({ genres });
});

router.get("/:genre/movies", async (req, res) => {
  const { genre } = req.params;
  const { limit = "24", offset = "0" } = req.query as Record<string, string>;
  const lim = Math.min(parseInt(limit) || 24, 100);
  const off = parseInt(offset) || 0;

  const movies = await query(
    "SELECT * FROM movies WHERE $1 = ANY(genres) ORDER BY rating DESC LIMIT $2 OFFSET $3",
    [genre, lim, off]
  );
  const countRow = await query<{ count: string }>("SELECT COUNT(*) as count FROM movies WHERE $1 = ANY(genres)", [genre]);
  res.json({ movies, genre, total: parseInt(countRow[0]?.count ?? "0") });
});

export default router;
