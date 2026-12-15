import { Router } from "express";
import {
  getIngredients,
} from "../controllers/ingredient.controller.js";

const router = Router();

router.get("/", getIngredients);

export default router;