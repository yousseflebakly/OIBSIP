import { Router } from "express";

import {
  getPizzas,
  getPizza,
} from "../controllers/pizza.controller.js";

const router = Router();

router.get("/", getPizzas);
router.get("/:slug", getPizza);

export default router;