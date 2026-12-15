import api from "./axios";

import type {
  PaymentConfiguration,
  PaymentSession,
  PaymentResponse,
  MockPaymentOutcome,
  VerifyPaymentInput,
} from "../types/payment.types";

import type {
  Order,
} from "../types/order.types";

export const paymentApi = {
  async getConfig(token: string) {
    const response = await api.get<
      PaymentResponse<PaymentConfiguration>
    >("/payments/config", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data.data;
  },

  async initiate(
    orderId: string,
    token: string
  ) {
    const response = await api.post<
      PaymentResponse<PaymentSession>
    >(
      "/payments/initiate",
      { orderId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data;
  },

  async completeMock(
    orderId: string,
    outcome: MockPaymentOutcome,
    token: string
  ) {
    const response = await api.post<
      PaymentResponse<Order>
    >(
      "/payments/mock/complete",
      {
        orderId,
        outcome,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data;
  },

  async verify(
    data: VerifyPaymentInput,
    token: string
  ) {
    const response = await api.post<
      PaymentResponse<Order>
    >(
      "/payments/verify",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data;
  },
};