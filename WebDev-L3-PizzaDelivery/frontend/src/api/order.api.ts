
import api from "./axios";

import {
  getOrderIdempotencyKey,
} from "../utils/orderIdempotency";

import type {
  CreateOrderInput,
  OrderResponse,
  OrdersResponse,
} from "../types/order.types";

export const orderApi = {
  async createOrder(
    data: CreateOrderInput,
    token: string,
    userId: string
  ) {
    const idempotencyKey =
      await getOrderIdempotencyKey(
        userId,
        data
      );

    const response = await api.post<OrderResponse>(
      "/orders",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Idempotency-Key": idempotencyKey,
        },
      }
    );

    return response.data.data;
  },

  async getOrders(token: string) {
    const response = await api.get<OrdersResponse>(
      "/orders",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data;
  },

  async getOrder(
    orderId: string,
    token: string,
    signal?: AbortSignal
  ) {
    const response = await api.get<OrderResponse>(
      `/orders/${encodeURIComponent(orderId)}`,
      {
        signal,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data;
  },
};
