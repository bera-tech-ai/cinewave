import { Router } from "express";
import { query, queryOne } from "../lib/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const { userId } = req.query as Record<string, string>;
  if (!userId) return res.json([]);
  const items = await query(
    "SELECT w.*, m.* FROM watchlists w JOIN movies m ON m.id = w.movie_id WHERE w.user_id = $1 ORDER BY w.created_at DESC",
    [userId]
  );
  res.json(items);
});

router.post("/", async (req, res) => {
  const { userId, movieId } = req.body as { userId: string; movieId: string };
  if (!userId || !movieId) return res.status(400).json({ error: "userId and movieId required" });
  try {
    await query("INSERT INTO watchlists (user_id, movie_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [userId, movieId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.delete("/:movieId", async (req, res) => {
  const { userId } = req.query as Record<string, string>;
  if (!userId) return res.status(400).json({ error: "userId required" });
  await query("DELETE FROM watchlists WHERE user_id = $1 AND movie_id = $2", [userId, req.params.movieId]);
  res.json({ success: true });
});

router.get("/check/:movieId", async (req, res) => {
  const { userId } = req.query as Record<string, string>;
  if (!userId) return res.json({ inWatchlist: false });
  const row = await queryOne("SELECT id FROM watchlists WHERE user_id = $1 AND movie_id = $2", [userId, req.params.movieId]);
  res.json({ inWatchlist: !!row });
});

export default router;
