import { Router } from "express";
import { query, queryOne } from "../lib/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const { genre, trending, limit = "20", offset = "0", sort = "rating" } = req.query as Record<string, string>;
  const lim = Math.min(parseInt(limit) || 20, 100);
  const off = parseInt(offset) || 0;

  let whereClauses = ["1=1"];
  const params: unknown[] = [];
  let idx = 1;

  if (genre) { whereClauses.push(`$${idx} = ANY(genres)`); params.push(genre); idx++; }
  if (trending === "true") whereClauses.push("is_trending = true");

  const orderMap: Record<string, string> = { rating: "rating DESC", year: "year DESC", views: "view_count DESC", title: "title ASC" };
  const where = whereClauses.join(" AND ");
  const sql = `SELECT * FROM movies WHERE ${where} ORDER BY ${orderMap[sort] ?? "rating DESC"} LIMIT $${idx} OFFSET $${idx + 1}`;
  params.push(lim, off);

  const movies = await query(sql, params);
  const countRow = await queryOne<{ count: string }>(`SELECT COUNT(*) as count FROM movies WHERE ${where}`, params.slice(0, -2));
  res.json({ movies, total: parseInt(countRow?.count ?? "0"), limit: lim, offset: off });
});

router.get("/trending", async (_req, res) => {
  const movies = await query("SELECT * FROM movies WHERE is_trending = true ORDER BY view_count DESC LIMIT 20");
  res.json({ movies });
});

router.get("/:id", async (req, res) => {
  const movie = await queryOne("SELECT * FROM movies WHERE id = $1", [req.params.id]);
  if (!movie) return res.status(404).json({ error: "Movie not found" });
  const sources = await query("SELECT * FROM movie_sources WHERE movie_id = $1 AND is_active = true ORDER BY quality DESC", [req.params.id]);
  res.json({ ...movie, sources });
});

router.get("/:id/related", async (req, res) => {
  const movie = await queryOne<{ genres: string[] }>("SELECT genres FROM movies WHERE id = $1", [req.params.id]);
  if (!movie) return res.status(404).json({ error: "Movie not found" });
  const related = await query("SELECT * FROM movies WHERE id != $1 AND genres && $2 ORDER BY rating DESC LIMIT 12", [req.params.id, movie.genres]);
  res.json({ movies: related });
});

router.post("/:id/view", async (req, res) => {
  await query("UPDATE movies SET view_count = view_count + 1 WHERE id = $1", [req.params.id]);
  res.json({ success: true });
});

export default router;
