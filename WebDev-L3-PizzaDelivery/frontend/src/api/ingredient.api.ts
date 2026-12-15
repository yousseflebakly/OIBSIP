import api from "./axios";
import type {
  IngredientsResponse,
} from "../types/ingredient.types";

export const ingredientApi = {
  getAll: async () => {
    const response =
      await api.get<IngredientsResponse>("/ingredients");

    return response.data.data;
  },
};