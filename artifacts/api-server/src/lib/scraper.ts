import axios from "axios";
import * as cheerio from "cheerio";
import { query, queryOne } from "./db.js";
import { logger } from "./logger.js";

const SOURCES = {
  moviebox:  "https://moviebox.ph",
  watchflix: "https://watchflix.to",
  showbox:   "https://showboxmovies.one",
  fmovies:   "https://fmovies.nz",
};

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Referer": "https://www.google.com/",
};

interface ScrapedMovie {
  title: string;
  year: number | null;
  description: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  genres: string[];
  rating: number;
  duration_minutes: number | null;
  language: string;
  director: string | null;
  cast_members: string[];
}

async function logScraping(source: string, status: string, moviesFound: number, moviesAdded: number, message?: string) {
  try {
    await query(
      "INSERT INTO scraping_logs (source, status, movies_found, movies_added, message, created_at) VALUES ($1,$2,$3,$4,$5,NOW()) ON CONFLICT DO NOTHING",
      [source, status, moviesFound, moviesAdded, message ?? null]
    );
  } catch { /* non-fatal */ }
}

async function upsertMovie(movie: ScrapedMovie, sourceUrl: string, sourceName: string): Promise<boolean> {
  try {
    const existing = await queryOne<{ id: string }>(
      "SELECT id FROM movies WHERE LOWER(title) = LOWER($1) AND year = $2",
      [movie.title, movie.year ?? new Date().getFullYear()]
    );

    let movieId: string;
    if (existing) {
      movieId = existing.id;
      // Update poster if we now have one
      if (movie.poster_url) {
        await query("UPDATE movies SET poster_url = COALESCE(NULLIF(poster_url,''), $1) WHERE id = $2", [movie.poster_url, movieId]);
      }
    } else {
      const inserted = await queryOne<{ id: string }>(
        `INSERT INTO movies (title, year, description, poster_url, backdrop_url, genres, rating, vote_count, view_count, is_trending, language, duration_minutes, director, cast_members)
         VALUES ($1,$2,$3,$4,$5,$6,$7,0,0,false,$8,$9,$10,$11) RETURNING id`,
        [
          movie.title,
          movie.year ?? new Date().getFullYear(),
          movie.description,
          movie.poster_url,
          movie.backdrop_url,
          movie.genres,
          movie.rating,
          movie.language,
          movie.duration_minutes,
          movie.director,
          movie.cast_members,
        ]
      );
      if (!inserted) return false;
      movieId = inserted.id;
    }

    // Add source link
    await query(
      `INSERT INTO movie_sources (movie_id, quality, source_type, url, source_name, is_active)
       VALUES ($1,'1080p','stream',$2,$3,true) ON CONFLICT (movie_id, url) DO NOTHING`,
      [movieId, sourceUrl, sourceName]
    );

    return !existing;
  } catch (err) {
    logger.error({ err }, `upsertMovie error: ${movie.title}`);
    return false;
  }
}

function absUrl(base: string, href: string | undefined): string {
  if (!href) return base;
  if (href.startsWith("http")) return href;
  if (href.startsWith("//")) return "https:" + href;
  if (href.startsWith("/")) return base.replace(/\/$/, "") + href;
  return base + "/" + href;
}

function cleanImg(src: string | undefined): string | null {
  if (!src || src.startsWith("data:")) return null;
  if (src.startsWith("//")) return "https:" + src;
  if (!src.startsWith("http")) return null;
  return src;
}

// ─── MovieBox.ph ─────────────────────────────────────────────────
async function scrapeMovieBox(): Promise<{ found: number; added: number }> {
  let found = 0, added = 0;
  const urls = [
    `${SOURCES.moviebox}`,
    `${SOURCES.moviebox}/movies`,
    `${SOURCES.moviebox}/trending`,
  ];
  for (const url of urls) {
    try {
      const { data: html } = await axios.get(url, { headers: HEADERS, timeout: 20000 });
      const $ = cheerio.load(html);

      // Try various selectors used by movie listing sites
      const selectors = [
        ".movie-item", ".film-poster", ".flw-item", ".item",
        "[class*='movie-card']", "[class*='film-item']", "article.item",
        ".movies-list .item", ".film_list .film_list-wrap .film-poster",
      ];

      for (const sel of selectors) {
        const items = $(sel);
        if (items.length < 3) continue;

        items.slice(0, 40).each((_, el) => {
          const $el = $(el);
          const title = $el.find(".film-name, .movie-title, h3, h2, .name, .title, strong").first().text().trim()
            || $el.find("a").first().attr("title") || "";
          if (!title || title.length < 2) return;

          const img = cleanImg(
            $el.find("img").first().attr("data-src") ||
            $el.find("img").first().attr("src") ||
            $el.find("[data-src]").first().attr("data-src")
          );
          const link = $el.find("a").first().attr("href");
          const yearText = $el.find(".year, .film-year, [class*='year']").text() || "";
          const yearMatch = yearText.match(/\d{4}/) || title.match(/\((\d{4})\)/);
          const year = yearMatch ? parseInt(yearMatch[1] || yearMatch[0]) : null;
          const cleanTitle = title.replace(/\(\d{4}\)/, "").trim();
          const quality = $el.find(".quality, .badge, [class*='quality']").text().trim();

          found++;
          (async () => {
            const sourceUrl = absUrl(SOURCES.moviebox, link);
            const wasAdded = await upsertMovie({
              title: cleanTitle || title, year,
              description: null, poster_url: img, backdrop_url: null,
              genres: ["Action"], rating: 7.0, duration_minutes: null,
              language: "en", director: null, cast_members: [],
            }, sourceUrl, "MovieBox");
            if (wasAdded) added++;
          })();
        });
        if (found > 0) break;
      }
    } catch (err) {
      logger.warn({ err, url }, "moviebox fetch failed");
    }
  }
  return { found, added };
}

// ─── WatchFlix.to ─────────────────────────────────────────────────
async function scrapeWatchFlix(): Promise<{ found: number; added: number }> {
  let found = 0, added = 0;
  const urls = [`${SOURCES.watchflix}`, `${SOURCES.watchflix}/movies`];
  for (const url of urls) {
    try {
      const { data: html } = await axios.get(url, { headers: HEADERS, timeout: 20000 });
      const $ = cheerio.load(html);

      const selectors = [".item", ".movie-item", ".film", "[class*='card']", "article", ".entry", ".post"];
      for (const sel of selectors) {
        const items = $(sel);
        if (items.length < 3) continue;

        items.slice(0, 40).each((_, el) => {
          const $el = $(el);
          const title = $el.find("h3, h2, .name, .title, strong, .film-name").first().text().trim()
            || $el.find("a").first().attr("title") || "";
          if (!title || title.length < 2) return;

          const img = cleanImg($el.find("img").first().attr("data-lazy-src") || $el.find("img").first().attr("src"));
          const link = $el.find("a").first().attr("href");
          const yearMatch = $el.find(".year, [class*='year']").text().match(/\d{4}/) || title.match(/\((\d{4})\)/);
          const year = yearMatch ? parseInt(yearMatch[1] || yearMatch[0]) : null;
          const cleanTitle = title.replace(/\(\d{4}\)/, "").trim();

          found++;
          (async () => {
            const wasAdded = await upsertMovie({
              title: cleanTitle || title, year, description: null,
              poster_url: img, backdrop_url: null,
              genres: ["Drama"], rating: 6.8, duration_minutes: null,
              language: "en", director: null, cast_members: [],
            }, absUrl(SOURCES.watchflix, link), "WatchFlix");
            if (wasAdded) added++;
          })();
        });
        if (found > 0) break;
      }
    } catch (err) {
      logger.warn({ err, url }, "watchflix fetch failed");
    }
  }
  return { found, added };
}

// ─── ShowBoxMovies.one ─────────────────────────────────────────────
async function scrapeShowBox(): Promise<{ found: number; added: number }> {
  let found = 0, added = 0;
  const urls = [`${SOURCES.showbox}`, `${SOURCES.showbox}/movies`];
  for (const url of urls) {
    try {
      const { data: html } = await axios.get(url, { headers: HEADERS, timeout: 20000 });
      const $ = cheerio.load(html);

      const selectors = [".movie", ".item", ".film-item", "[class*='movie']", "[class*='poster']", "article", ".entry-item"];
      for (const sel of selectors) {
        const items = $(sel);
        if (items.length < 3) continue;

        items.slice(0, 40).each((_, el) => {
          const $el = $(el);
          const title = $el.find("h3, h2, .title, .name, .movie-title").first().text().trim()
            || $el.find("a").first().attr("title") || "";
          if (!title || title.length < 2) return;

          const img = cleanImg($el.find("img").first().attr("src") || $el.find("img").first().attr("data-src"));
          const link = $el.find("a").first().attr("href");
          const yearMatch = $el.find(".year, [class*='year']").text().match(/\d{4}/) || title.match(/\((\d{4})\)/);
          const year = yearMatch ? parseInt(yearMatch[1] || yearMatch[0]) : null;
          const cleanTitle = title.replace(/\(\d{4}\)/, "").trim();

          found++;
          (async () => {
            const wasAdded = await upsertMovie({
              title: cleanTitle || title, year, description: null,
              poster_url: img, backdrop_url: null,
              genres: ["Thriller"], rating: 7.2, duration_minutes: null,
              language: "en", director: null, cast_members: [],
            }, absUrl(SOURCES.showbox, link), "ShowBox");
            if (wasAdded) added++;
          })();
        });
        if (found > 0) break;
      }
    } catch (err) {
      logger.warn({ err, url }, "showbox fetch failed");
    }
  }
  return { found, added };
}

// ─── FMovies.nz ─────────────────────────────────────────────────
async function scrapeFMovies(): Promise<{ found: number; added: number }> {
  let found = 0, added = 0;
  const urls = [`${SOURCES.fmovies}`, `${SOURCES.fmovies}/movies`, `${SOURCES.fmovies}/home`];
  for (const url of urls) {
    try {
      const { data: html } = await axios.get(url, { headers: HEADERS, timeout: 20000 });
      const $ = cheerio.load(html);

      const selectors = [".item", ".movie", ".flw-item", "[class*='item']", "[class*='film']", "article"];
      for (const sel of selectors) {
        const items = $(sel);
        if (items.length < 3) continue;

        items.slice(0, 40).each((_, el) => {
          const $el = $(el);
          const title = $el.find("h3, h2, .film-name, .title, .name").first().text().trim()
            || $el.find("a").first().attr("title") || "";
          if (!title || title.length < 2) return;

          const img = cleanImg($el.find("img").first().attr("data-src") || $el.find("img").first().attr("src"));
          const link = $el.find("a").first().attr("href");
          const yearMatch = $el.find(".year, .fdi-item, [class*='year']").text().match(/\d{4}/) || title.match(/\((\d{4})\)/);
          const year = yearMatch ? parseInt(yearMatch[1] || yearMatch[0]) : null;
          const cleanTitle = title.replace(/\(\d{4}\)/, "").trim();

          found++;
          (async () => {
            const wasAdded = await upsertMovie({
              title: cleanTitle || title, year, description: null,
              poster_url: img, backdrop_url: null,
              genres: ["Action"], rating: 7.0, duration_minutes: null,
              language: "en", director: null, cast_members: [],
            }, absUrl(SOURCES.fmovies, link), "FMovies");
            if (wasAdded) added++;
          })();
        });
        if (found > 0) break;
      }
    } catch (err) {
      logger.warn({ err, url }, "fmovies fetch failed");
    }
  }
  return { found, added };
}

// ─── Public API ─────────────────────────────────────────────────
export async function scrapeSource(source: string): Promise<{ found: number; added: number }> {
  let result = { found: 0, added: 0 };
  try {
    switch (source) {
      case "moviebox":  result = await scrapeMovieBox(); break;
      case "watchflix": result = await scrapeWatchFlix(); break;
      case "showbox":   result = await scrapeShowBox(); break;
      case "fmovies":   result = await scrapeFMovies(); break;
      default: throw new Error(`Unknown source: ${source}`);
    }
    await logScraping(source, "success", result.found, result.added);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await logScraping(source, "error", result.found, result.added, msg);
  }
  return result;
}

export async function scrapeAllSources(): Promise<Record<string, { found: number; added: number }>> {
  const results = await Promise.allSettled([
    scrapeSource("moviebox"),
    scrapeSource("watchflix"),
    scrapeSource("showbox"),
    scrapeSource("fmovies"),
  ]);
  return {
    moviebox: results[0].status === "fulfilled" ? results[0].value : { found: 0, added: 0 },
    watchflix: results[1].status === "fulfilled" ? results[1].value : { found: 0, added: 0 },
    showbox: results[2].status === "fulfilled" ? results[2].value : { found: 0, added: 0 },
    fmovies: results[3].status === "fulfilled" ? results[3].value : { found: 0, added: 0 },
  };
}
