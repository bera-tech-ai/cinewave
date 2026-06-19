import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import moviesRouter from "./movies.js";
import searchRouter from "./search.js";
import genresRouter from "./genres.js";
import watchlistRouter from "./watchlist.js";
import reviewsRouter from "./reviews.js";
import historyRouter from "./history.js";
import scrapingRouter from "./scraping.js";
import setupRouter from "./setup.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/movies", moviesRouter);
router.use("/search", searchRouter);
router.use("/genres", genresRouter);
router.use("/watchlist", watchlistRouter);
router.use("/reviews", reviewsRouter);
router.use("/history", historyRouter);
router.use("/scraping", scrapingRouter);
router.use("/setup", setupRouter);

export default router;
