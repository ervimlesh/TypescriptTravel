import { Router } from "express";
import { exchangeRateController, flightResultController, getLocations } from "../controllers/flightController.js";
const router = Router();

/* =======================
   Flight Routes
======================= */

router.get("/locations", getLocations);

router.get("/search-flights", flightResultController);

router.post("/travel/getbill", flightResultController);

router.get("/exchange-rates", exchangeRateController);

export default router;
