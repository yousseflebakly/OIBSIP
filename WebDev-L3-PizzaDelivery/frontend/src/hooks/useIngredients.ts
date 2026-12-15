import { useEffect, useState } from "react";
import { ingredientApi } from "../api/ingredient.api";
import type { Ingredient } from "../types/ingredient.types";

export function useIngredients() {
  const [ingredients, setIngredients] =
    useState<Ingredient[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchIngredients = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await ingredientApi.getAll();

        if (active) {
          setIngredients(data);
        }
      } catch {
        if (active) {
          setError(
            "Unable to load ingredients. Please try again."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void fetchIngredients();

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setAttempt((previous) => previous + 1);
  };

  return {
    bases: ingredients.filter(
      (item) => item.type === "base"
    ),
    sauces: ingredients.filter(
      (item) => item.type === "sauce"
    ),
    cheeses: ingredients.filter(
      (item) => item.type === "cheese"
    ),
    vegetables: ingredients.filter(
      (item) => item.type === "vegetable"
    ),
    isLoading,
    error,
    retry,
  };
}