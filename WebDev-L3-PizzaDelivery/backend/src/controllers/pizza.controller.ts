import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getAvailablePizzas,
  getPizzaBySlug,
} from "../services/pizza.service.js";

export const getPizzas = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pizzas = await getAvailablePizzas();

    res.status(200).json({
      success: true,
      count: pizzas.length,
      data: pizzas,
    });
  } catch (error) {
    next(error);
  }
};

export const getPizza = async (
  req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pizza = await getPizzaBySlug(req.params.slug);

    if (!pizza) {
      res.status(404).json({
        success: false,
        message: "Pizza not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: pizza,
    });
  } catch (error) {
    next(error);
  }
};