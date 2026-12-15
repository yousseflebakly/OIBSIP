import "dotenv/config";
import mongoose from "mongoose";

import { Pizza } from "../models/pizza.model.js";
import { Ingredient } from "../models/ingredient.model.js";

import {
  pizzaRecipes,
} from "../config/pizza-recipes.config.js";

async function verifyRecipes() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(uri);

    const pizzas = await Pizza.find().lean();
    const ingredients = await Ingredient.find().lean();

    const ingredientSlugs = new Set(
      ingredients.map(
        (ingredient) => ingredient.slug
      )
    );

    let hasErrors = false;

    for (const pizza of pizzas) {
      const recipe = pizzaRecipes[pizza.slug];

      if (!recipe || recipe.length === 0) {
        console.error(
          `Missing recipe: ${pizza.name}`
        );

        hasErrors = true;
        continue;
      }

      const missing = recipe.filter(
        (entry) =>
          !ingredientSlugs.has(entry.slug)
      );

      if (missing.length > 0) {
        console.error(
          `${pizza.name}: Missing ingredients`,
          missing.map((entry) => entry.slug)
        );

        hasErrors = true;
      } else {
        console.log(`OK: ${pizza.name}`);
      }
    }

    if (hasErrors) {
      process.exitCode = 1;
    } else {
      console.log(
        "All configured pizza recipes are valid."
      );
    }
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void verifyRecipes();