import type { ClientSession } from "mongoose";

import { Pizza } from "../models/pizza.model.js";
import { Ingredient } from "../models/ingredient.model.js";

import type {
  OrderItem,
} from "../models/order.model.js";

import {
  pizzaRecipes,
} from "../config/pizza-recipes.config.js";

import { OrderError } from "./order.service.js";

export async function getInventoryRequirements(
  items: OrderItem[],
  session: ClientSession
): Promise<Map<string, number>> {
  const requirements = new Map<string, number>();

  const addRequirement = (
    ingredientId: string,
    quantity: number
  ) => {
    requirements.set(
      ingredientId,
      (requirements.get(ingredientId) ?? 0) +
        quantity
    );
  };

  for (const item of items) {
    if (item.type === "custom") {
      for (const ingredient of item.ingredients) {
        addRequirement(
          ingredient.ingredientId.toString(),
          item.quantity
        );
      }

      continue;
    }

    const pizza = await Pizza.findOne({
      _id: item.pizzaId,
      isAvailable: true,
    }).session(session);

    if (!pizza) {
      throw new OrderError(
        "Selected pizza is unavailable",
        409
      );
    }

    const recipe = pizzaRecipes[pizza.slug];

    if (!recipe || recipe.length === 0) {
      throw new OrderError(
        `Recipe is missing for ${pizza.name}`,
        409
      );
    }

    const ingredients = await Ingredient.find({
      slug: {
        $in: recipe.map((entry) => entry.slug),
      },
      isAvailable: true,
    }).session(session);

    const ingredientMap = new Map(
      ingredients.map((ingredient) => [
        ingredient.slug,
        ingredient,
      ])
    );

    for (const entry of recipe) {
      const ingredient = ingredientMap.get(
        entry.slug
      );

      if (!ingredient) {
        throw new OrderError(
          `Ingredient unavailable: ${entry.slug}`,
          409
        );
      }

      addRequirement(
        ingredient._id.toString(),
        entry.quantity * item.quantity
      );
    }
  }

  return requirements;
}