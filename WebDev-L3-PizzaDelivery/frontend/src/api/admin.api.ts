
import api from "./axios";

import type {
  AdminIngredient,
  AdminInventoryResponse,
  AdminOrder,
  AdminOrdersQuery,
  AdminOrdersResponse,
  AdminOrderNextStatus,
  AdminUpdateResponse,
  InventoryUpdate,
} from "../types/admin.types";

const authHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
});

export const adminApi = {
  async getInventory(token: string, signal?: AbortSignal) {
    const response = await api.get<AdminInventoryResponse>(
      "/admin/inventory",
      {
        headers: authHeaders(token),
        signal,
      }
    );

    return response.data.data;
  },

  async updateInventory(
    id: string,
    data: InventoryUpdate,
    token: string
  ) {
    const response = await api.patch<
      AdminUpdateResponse<AdminIngredient>
    >(
      `/admin/inventory/${encodeURIComponent(id)}`,
      data,
      { headers: authHeaders(token) }
    );

    return response.data.data;
  },

  async getOrders(
    token: string,
    query: AdminOrdersQuery = {},
    signal?: AbortSignal
  ) {
    const response = await api.get<AdminOrdersResponse>(
      "/admin/orders",
      {
        params: query,
        headers: authHeaders(token),
        signal,
      }
    );

    return response.data;
  },

  async updateOrderStatus(
    id: string,
    status: AdminOrderNextStatus,
    token: string
  ) {
    const response = await api.patch<
      AdminUpdateResponse<AdminOrder>
    >(
      `/admin/orders/${encodeURIComponent(id)}/status`,
      { status },
      { headers: authHeaders(token) }
    );

    return response.data.data;
  },
};
