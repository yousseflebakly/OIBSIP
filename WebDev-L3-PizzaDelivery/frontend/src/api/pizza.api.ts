import api from "./axios";

import type {
  PizzasResponse,
  PizzaResponse,
} from "../types/pizza.types";

export const pizzaApi = {
  getAll: async () => {
    const response =
      await api.get<PizzasResponse>("/pizzas");

    return response.data.data;
  },

  getBySlug: async (slug: string) => {
    const response = await api.get<PizzaResponse>(
      `/pizzas/${encodeURIComponent(slug)}`
    );

    return response.data.data;
  },
};