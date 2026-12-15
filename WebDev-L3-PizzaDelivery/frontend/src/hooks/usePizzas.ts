import { useEffect, useState } from "react";
import { pizzaApi } from "../api/pizza.api";
import type { Pizza } from "../types/pizza.types";

export function usePizzas() {
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchPizzas = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await pizzaApi.getAll();

        if (active) {
          setPizzas(data);
        }
      } catch {
        if (active) {
          setError("Unable to load pizzas. Please try again.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void fetchPizzas();

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setAttempt((previous) => previous + 1);
  };

  return {
    pizzas,
    isLoading,
    error,
    retry,
  };
}