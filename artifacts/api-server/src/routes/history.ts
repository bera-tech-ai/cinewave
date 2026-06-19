import { Router } from "express";
import { query } from "../lib/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const { userId, limit = "20" } = req.query as Record<string, string>;
  if (!userId) return res.json([]);
  const history = await query(
    "SELECT h.*, m.title, m.poster_url, m.backdrop_url, m.duration_minutes, m.genres, m.rating FROM watch_history h JOIN movies m ON m.id = h.movie_id WHERE h.user_id = $1 ORDER BY h.updated_at DESC LIMIT $2",
    [userId, parseInt(limit) || 20]
  );
  res.json(history);
});

router.post("/", async (req, res) => {
  const { userId, movieId, progressSeconds = 0, completed = false } = req.body as { userId: string; movieId: string; progressSeconds?: number; completed?: boolean };
  if (!userId || !movieId) return res.status(400).json({ error: "userId and movieId required" });
  try {
    await query(
      `INSERT INTO watch_history (user_id, movie_id, progress_seconds, completed, watched_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       ON CONFLICT (user_id, movie_id) DO UPDATE SET progress_seconds = $3, completed = $4, updated_at = NOW()`,
      [userId, movieId, progressSeconds, completed]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.delete("/:movieId", async (req, res) => {
  const { userId } = req.query as Record<string, string>;
  if (!userId) return res.status(400).json({ error: "userId required" });
  await query("DELETE FROM watch_history WHERE user_id = $1 AND movie_id = $2", [userId, req.params.movieId]);
  res.json({ success: true });
});

export default router;
