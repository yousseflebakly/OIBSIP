import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getAvailableIngredients,
} from "../services/ingredient.service.js";

export const getIngredients = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ingredients = await getAvailableIngredients();

    res.status(200).json({
      success: true,
      count: ingredients.length,
      data: ingredients,
    });
  } catch (error) {
    next(error);
  }
};