
import { useEffect, useState } from "react";
import axios from "axios";

import { orderApi } from "../api/order.api";

import type { Order } from "../types/order.types";

import { isTerminalOrder } from "../utils/orderStatus";

const POLLING_INTERVAL = 5000;

interface TrackingState {
  order: Order | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
}

interface TrackingSnapshot extends TrackingState {
  orderId: string | undefined;
  token: string | null;
}

const initialState: TrackingState = {
  order: null,
  isLoading: true,
  isRefreshing: false,
  error: null,
};

export function useOrderTracking(
  orderId: string | undefined,
  token: string | null
): TrackingState {
  const [snapshot, setSnapshot] =
    useState<TrackingSnapshot | null>(null);

  useEffect(() => {
    if (!orderId || !token) {
      return;
    }

    const controller = new AbortController();

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function fetchOrder() {
      if (!active || !orderId || !token) {
        return;
      }

      let shouldContinue = true;

      try {
        const order = await orderApi.getOrder(
          orderId,
          token,
          controller.signal
        );

        if (!active) return;

        setSnapshot({
          orderId,
          token,
          order,
          isLoading: false,
          isRefreshing: false,
          error: null,
        });

        shouldContinue = !isTerminalOrder(
          order.status
        );
      } catch (error: unknown) {
        if (!active || axios.isCancel(error)) {
          shouldContinue = false;
          return;
        }

        let message =
          "Unable to update your order. Please try again.";

        if (axios.isAxiosError(error)) {
          const status = error.response?.status;

          if (status === 401 || status === 403) {
            message =
              "Your session has expired or access is denied.";
            shouldContinue = false;
          } else if (status === 404) {
            message = "Order not found.";
            shouldContinue = false;
          } else if (status === 400) {
            message = "Invalid order ID.";
            shouldContinue = false;
          }
        }

        setSnapshot((previous) => ({
          orderId,
          token,
          order:
            shouldContinue &&
            previous?.orderId === orderId &&
            previous?.token === token
              ? previous.order
              : null,
          isLoading: false,
          isRefreshing: false,
          error: message,
        }));
      } finally {
        if (active && shouldContinue) {
          timer = setTimeout(() => {
            if (!active) return;

            setSnapshot((previous) => {
              if (
                !previous ||
                previous.orderId !== orderId ||
                previous.token !== token
              ) {
                return previous;
              }

              return {
                ...previous,
                isRefreshing: true,
              };
            });

            void fetchOrder();
          }, POLLING_INTERVAL);
        }
      }
    }

    void fetchOrder();

    return () => {
      active = false;
      controller.abort();

      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
  }, [orderId, token]);

  if (!orderId || !token) {
    return {
      ...initialState,
      isLoading: false,
      error: "Unable to access this order.",
    };
  }

  if (
    !snapshot ||
    snapshot.orderId !== orderId ||
    snapshot.token !== token
  ) {
    return initialState;
  }

  return {
    order: snapshot.order,
    isLoading: snapshot.isLoading,
    isRefreshing: snapshot.isRefreshing,
    error: snapshot.error,
  };
}
