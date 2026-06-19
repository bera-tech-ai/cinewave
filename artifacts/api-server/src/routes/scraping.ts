import { Router } from "express";
import { scrapeAllSources, scrapeSource } from "../lib/scraper.js";
import { query } from "../lib/db.js";

const router = Router();

// POST /api/scraping/trigger
router.post("/trigger", async (req, res) => {
  try {
    const { source = "all" } = req.body;
    const jobId = `job_${Date.now()}`;

    if (source === "all") {
      scrapeAllSources().catch((err: Error) => req.log.error({ err }, "Scraping background error"));
    } else {
      scrapeSource(source).catch((err: Error) => req.log.error({ err }, "Scraping background error"));
    }

    res.status(202).json({ job_id: jobId, source, status: "running", started_at: new Date().toISOString() });
  } catch (err) {
    req.log.error({ err }, "trigger error");
    res.status(500).json({ error: "Failed to trigger scraping" });
  }
});

// GET /api/scraping/logs
router.get("/logs", async (req, res) => {
  try {
    const limit = Math.min(50, parseInt((req.query.limit as string) || "20"));
    const result = await query(
      "SELECT * FROM scraping_logs ORDER BY created_at DESC LIMIT $1",
      [limit]
    );
    res.json(result.rows);
  } catch (err) {
    req.log.error({ err }, "logs error");
    res.status(500).json({ error: "Failed to get logs" });
  }
});

export default router;
