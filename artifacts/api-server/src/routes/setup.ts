import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";

const router = Router();

const SEED_MOVIES = [
  { title: "The Dark Knight", year: 2008, description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.", poster_url: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg", genres: ["Action","Crime","Drama","Thriller"], rating: 9.0, vote_count: 12000, view_count: 85000, duration_minutes: 152, language: "en", director: "Christopher Nolan", cast: ["Christian Bale","Heath Ledger","Aaron Eckhart"], is_trending: true },
  { title: "Inception", year: 2010, description: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.", poster_url: "https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg", genres: ["Action","Science Fiction","Adventure"], rating: 8.8, vote_count: 10500, view_count: 72000, duration_minutes: 148, language: "en", director: "Christopher Nolan", cast: ["Leonardo DiCaprio","Joseph Gordon-Levitt","Elliot Page"], is_trending: true },
  { title: "Interstellar", year: 2014, description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", poster_url: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/xu9zaAevzQ5nnrsXN6JcahLnG4i.jpg", genres: ["Adventure","Drama","Science Fiction"], rating: 8.6, vote_count: 9800, view_count: 68000, duration_minutes: 169, language: "en", director: "Christopher Nolan", cast: ["Matthew McConaughey","Anne Hathaway","Jessica Chastain"], is_trending: true },
  { title: "Parasite", year: 2019, description: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.", poster_url: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg", genres: ["Comedy","Thriller","Drama"], rating: 8.5, vote_count: 9200, view_count: 55000, duration_minutes: 132, language: "ko", director: "Bong Joon-ho", cast: ["Song Kang-ho","Lee Sun-kyun","Cho Yeo-jeong"], is_trending: true },
  { title: "The Shawshank Redemption", year: 1994, description: "Over the course of several years, two convicts form a friendship, seeking consolation and, eventually, redemption through basic compassion.", poster_url: "https://image.tmdb.org/t/p/w500/lyQBXzOQSuE59IsHyhrp0qIiPAz.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg", genres: ["Drama","Crime"], rating: 9.3, vote_count: 15000, view_count: 92000, duration_minutes: 142, language: "en", director: "Frank Darabont", cast: ["Tim Robbins","Morgan Freeman"], is_trending: false },
  { title: "Pulp Fiction", year: 1994, description: "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.", poster_url: "https://image.tmdb.org/t/p/w500/fIE3lAGcZDV1G6XM5KmuWnNsPp1.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg", genres: ["Thriller","Crime"], rating: 8.9, vote_count: 11000, view_count: 78000, duration_minutes: 154, language: "en", director: "Quentin Tarantino", cast: ["John Travolta","Uma Thurman","Samuel L. Jackson"], is_trending: true },
  { title: "Avengers: Endgame", year: 2019, description: "After the devastating events of Avengers: Infinity War, the universe is in ruins. The Avengers assemble once more.", poster_url: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg", genres: ["Action","Adventure","Science Fiction"], rating: 8.4, vote_count: 13000, view_count: 110000, duration_minutes: 181, language: "en", director: "Anthony Russo", cast: ["Robert Downey Jr.","Chris Evans","Mark Ruffalo","Chris Hemsworth"], is_trending: true },
  { title: "Spider-Man: No Way Home", year: 2021, description: "Peter Parker's secret identity is revealed, and he asks Doctor Strange to help him.", poster_url: "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/iQFcwSGbZXMkeyKrxbPnwnRo5fl.jpg", genres: ["Action","Adventure","Science Fiction"], rating: 8.2, vote_count: 11500, view_count: 95000, duration_minutes: 148, language: "en", director: "Jon Watts", cast: ["Tom Holland","Zendaya","Benedict Cumberbatch"], is_trending: true },
  { title: "Dune", year: 2021, description: "Paul Atreides must travel to the most dangerous planet in the universe to ensure the future of his family.", poster_url: "https://image.tmdb.org/t/p/w500/d5NXSklpcvzsGsonoko3hipEYNa.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg", genres: ["Action","Adventure","Science Fiction"], rating: 8.0, vote_count: 8500, view_count: 62000, duration_minutes: 155, language: "en", director: "Denis Villeneuve", cast: ["Timothée Chalamet","Rebecca Ferguson","Oscar Isaac"], is_trending: true },
  { title: "The Godfather", year: 1972, description: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.", poster_url: "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsLLeHO4NqMnL.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/tmU7GeKVybMWFbimeFsj0wnKjyM.jpg", genres: ["Drama","Crime"], rating: 9.2, vote_count: 14000, view_count: 88000, duration_minutes: 175, language: "en", director: "Francis Ford Coppola", cast: ["Marlon Brando","Al Pacino","James Caan"], is_trending: false },
  { title: "Everything Everywhere All at Once", year: 2022, description: "An aging Chinese immigrant is swept up in an insane adventure in which she alone can save the world by exploring other universes.", poster_url: "https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/fN7yPeT2FHWbZFScl8cBLHmGxKe.jpg", genres: ["Action","Adventure","Comedy","Science Fiction"], rating: 8.0, vote_count: 8800, view_count: 48000, duration_minutes: 139, language: "en", director: "Daniel Kwan", cast: ["Michelle Yeoh","Ke Huy Quan","Jamie Lee Curtis"], is_trending: true },
  { title: "Oppenheimer", year: 2023, description: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.", poster_url: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/rLb2cwF3Pazuxaj0sRXQ037tGI1.jpg", genres: ["Drama","History"], rating: 8.4, vote_count: 10200, view_count: 71000, duration_minutes: 181, language: "en", director: "Christopher Nolan", cast: ["Cillian Murphy","Emily Blunt","Matt Damon"], is_trending: true },
  { title: "Joker", year: 2019, description: "A socially inept clown-for-hire and mentally ill loner slowly goes insane and transforms into a violent, criminal mastermind.", poster_url: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/n6bUvigpRFqSwmPp1m2YADdbRBc.jpg", genres: ["Crime","Drama","Thriller"], rating: 8.4, vote_count: 10000, view_count: 75000, duration_minutes: 122, language: "en", director: "Todd Phillips", cast: ["Joaquin Phoenix","Robert De Niro"], is_trending: true },
  { title: "Fight Club", year: 1999, description: "An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.", poster_url: "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzVPzWR.jpg", genres: ["Drama","Thriller"], rating: 8.8, vote_count: 11500, view_count: 80000, duration_minutes: 139, language: "en", director: "David Fincher", cast: ["Brad Pitt","Edward Norton","Helena Bonham Carter"], is_trending: false },
  { title: "The Matrix", year: 1999, description: "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.", poster_url: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg", genres: ["Action","Science Fiction"], rating: 8.7, vote_count: 10800, view_count: 82000, duration_minutes: 136, language: "en", director: "Lana Wachowski", cast: ["Keanu Reeves","Laurence Fishburne","Carrie-Anne Moss"], is_trending: false },
  { title: "Goodfellas", year: 1990, description: "The story of Henry Hill and his life in the mob, covering his rise to fame and his fall as an FBI informant.", poster_url: "https://image.tmdb.org/t/p/w500/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/sw7mordbZxgITU877yTpZCud90M.jpg", genres: ["Drama","Crime"], rating: 8.7, vote_count: 10000, view_count: 65000, duration_minutes: 146, language: "en", director: "Martin Scorsese", cast: ["Ray Liotta","Robert De Niro","Joe Pesci"], is_trending: false },
  { title: "Gladiator", year: 2000, description: "A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family.", poster_url: "https://image.tmdb.org/t/p/w500/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/6WBIzCgmDCYrqh64yDREGeDk9d3.jpg", genres: ["Action","Adventure","Drama"], rating: 8.5, vote_count: 9500, view_count: 70000, duration_minutes: 155, language: "en", director: "Ridley Scott", cast: ["Russell Crowe","Joaquin Phoenix","Connie Nielsen"], is_trending: false },
  { title: "The Lion King", year: 1994, description: "A young lion cub flees his kingdom only to learn the true meaning of responsibility and bravery.", poster_url: "https://image.tmdb.org/t/p/w500/sKCr78MXSLixwmZ8DyJLrpMsd15.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/wXsQvli6tWqja51pYxXNG1LFIGV.jpg", genres: ["Animation","Family","Drama"], rating: 8.5, vote_count: 10000, view_count: 88000, duration_minutes: 88, language: "en", director: "Roger Allers", cast: ["Matthew Broderick","Jeremy Irons","James Earl Jones"], is_trending: false },
  { title: "Whiplash", year: 2014, description: "A promising young drummer enrolls at a cut-throat music conservatory where his dreams are mentored by an instructor who will stop at nothing.", poster_url: "https://image.tmdb.org/t/p/w500/lIv1QinFqz4dlp5U4lQ6HaiskOZ.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/6bbZ6XyvgfjhQwbplnUh1LSj1ky.jpg", genres: ["Drama","Music"], rating: 8.5, vote_count: 8700, view_count: 42000, duration_minutes: 107, language: "en", director: "Damien Chazelle", cast: ["Miles Teller","J.K. Simmons"], is_trending: false },
  { title: "Mad Max: Fury Road", year: 2015, description: "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search of her homeland.", poster_url: "https://image.tmdb.org/t/p/w500/hA2ple9q4qnwxp3hKVNhroipsir.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/phszHPFbhAb2zVQmJLCOHkBqkPG.jpg", genres: ["Action","Adventure","Science Fiction"], rating: 8.1, vote_count: 9200, view_count: 58000, duration_minutes: 120, language: "en", director: "George Miller", cast: ["Tom Hardy","Charlize Theron"], is_trending: false },
  { title: "La La Land", year: 2016, description: "While navigating their careers in Los Angeles, a pianist and an actress fall in love.", poster_url: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/nadTlnTE6DdFEWFYRouKjcHdYvt.jpg", genres: ["Comedy","Drama","Music","Romance"], rating: 8.0, vote_count: 8900, view_count: 52000, duration_minutes: 128, language: "en", director: "Damien Chazelle", cast: ["Ryan Gosling","Emma Stone"], is_trending: false },
  { title: "Get Out", year: 2017, description: "A young African American visits his White girlfriend's family estate and soon meets with disturbing discoveries.", poster_url: "https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/v1RB6bODpMYBKNDhBbKEiVOmEiD.jpg", genres: ["Mystery","Thriller","Horror"], rating: 7.7, vote_count: 7500, view_count: 38000, duration_minutes: 104, language: "en", director: "Jordan Peele", cast: ["Daniel Kaluuya","Allison Williams"], is_trending: false },
  { title: "The Revenant", year: 2015, description: "A frontiersman on a fur trading expedition in the 1820s fights for survival after being mauled by a bear.", poster_url: "https://image.tmdb.org/t/p/w500/ji3ecJphATlVgWNY0B0RVXZizDF.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/3nMnNiHoSAC0VfYbpMjMNdIjqb9.jpg", genres: ["Adventure","Drama","Western"], rating: 8.0, vote_count: 8500, view_count: 45000, duration_minutes: 156, language: "en", director: "Alejandro G. Iñárritu", cast: ["Leonardo DiCaprio","Tom Hardy"], is_trending: false },
  { title: "Hereditary", year: 2018, description: "When the matriarch of the Graham family passes away, her daughter's family begins to unravel cryptic and terrifying secrets about their ancestry.", poster_url: "https://image.tmdb.org/t/p/w500/4rMmOGNqaoBSJTTS7GbSy2a7J3N.jpg", backdrop_url: "https://image.tmdb.org/t/p/original/mP7GDHlFioRbQ4K4Sm7e0GHFNk8.jpg", genres: ["Horror","Mystery","Drama"], rating: 7.3, vote_count: 6800, view_count: 28000, duration_minutes: 127, language: "en", director: "Ari Aster", cast: ["Toni Collette","Alex Wolff","Milly Shapiro"], is_trending: false },
];

// POST /api/setup — seed the database with movies (run once)
router.post("/", async (req, res) => {
  try {
    const results = { movies_inserted: 0, sources_inserted: 0, errors: [] as string[] };

    for (const movie of SEED_MOVIES) {
      const { data: existing } = await supabaseAdmin
        .from("movies")
        .select("id")
        .eq("title", movie.title)
        .eq("year", movie.year)
        .maybeSingle();

      let movieId: string;
      if (!existing) {
        const { data: inserted, error } = await supabaseAdmin
          .from("movies")
          .insert({ ...movie, created_at: new Date().toISOString() })
          .select("id")
          .single();
        if (error || !inserted) { results.errors.push(`${movie.title}: ${error?.message}`); continue; }
        movieId = inserted.id;
        results.movies_inserted++;
      } else {
        movieId = existing.id;
      }

      // Add demo HLS sources
      for (const quality of ["1080p", "720p"] as const) {
        await supabaseAdmin.from("movie_sources").upsert({
          movie_id: movieId,
          quality,
          source_type: "stream",
          url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
          source_name: "Demo Stream",
          is_active: true,
        }, { onConflict: "movie_id,url" });
        results.sources_inserted++;
      }
    }

    res.json({ success: true, ...results });
  } catch (err) {
    req.log.error({ err }, "setup error");
    res.status(500).json({ error: String(err) });
  }
});

// GET /api/setup — check status
router.get("/", async (req, res) => {
  try {
    const { count, error } = await supabaseAdmin.from("movies").select("*", { count: "exact", head: true });
    if (error) return res.json({ status: "tables_missing", error: error.message, action: "Run supabase/schema.sql in your Supabase SQL Editor" });
    res.json({ status: "ok", movies_count: count || 0 });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export default router;
