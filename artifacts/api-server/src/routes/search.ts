import { Router } from "express";
import { query } from "../lib/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const { q, genre, limit = "20" } = req.query as Record<string, string>;
  if (!q || q.trim().length === 0) return res.json({ results: [], total: 0, query: "" });

  const lim = Math.min(parseInt(limit) || 20, 100);
  const search = `%${q.trim()}%`;
  let sql = "SELECT * FROM movies WHERE (title ILIKE $1 OR description ILIKE $1 OR director ILIKE $1)";
  const params: unknown[] = [search];
  let idx = 2;

  if (genre) { sql += ` AND $${idx} = ANY(genres)`; params.push(genre); idx++; }
  sql += ` ORDER BY rating DESC LIMIT $${idx}`;
  params.push(lim);

  const results = await query(sql, params);
  res.json({ results, total: results.length, query: q.trim() });
});

export default router;
