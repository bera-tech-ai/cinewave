import { Router } from "express";
import { query, queryOne } from "../lib/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const { movieId, limit = "20" } = req.query as Record<string, string>;
  if (!movieId) return res.json([]);
  const reviews = await query(
    "SELECT * FROM reviews WHERE movie_id = $1 ORDER BY created_at DESC LIMIT $2",
    [movieId, parseInt(limit) || 20]
  );
  res.json(reviews);
});

router.post("/", async (req, res) => {
  const { userId, movieId, rating, content } = req.body as { userId: string; movieId: string; rating: number; content?: string };
  if (!userId || !movieId || !rating) return res.status(400).json({ error: "userId, movieId, and rating required" });
  try {
    const existing = await queryOne("SELECT id FROM reviews WHERE user_id = $1 AND movie_id = $2", [userId, movieId]);
    if (existing) {
      await query("UPDATE reviews SET rating = $1, content = $2, updated_at = NOW() WHERE user_id = $3 AND movie_id = $4", [rating, content, userId, movieId]);
    } else {
      await query("INSERT INTO reviews (user_id, movie_id, rating, content) VALUES ($1, $2, $3, $4)", [userId, movieId, rating, content]);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.delete("/:id", async (req, res) => {
  const { userId } = req.query as Record<string, string>;
  if (!userId) return res.status(400).json({ error: "userId required" });
  await query("DELETE FROM reviews WHERE id = $1 AND user_id = $2", [req.params.id, userId]);
  res.json({ success: true });
});

export default router;
