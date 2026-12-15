
import type { OrderStatus } from "../types/order.types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending Payment",
  received: "Order Received",
  in_kitchen: "In Kitchen",
  sent_to_delivery: "Sent to Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const TRACKING_STEPS = [
  {
    status: "received",
    label: "Order Received",
    description: "We have received your order.",
  },
  {
    status: "in_kitchen",
    label: "In Kitchen",
    description: "Your pizza is being prepared.",
  },
  {
    status: "sent_to_delivery",
    label: "Sent to Delivery",
    description: "Your pizza is on its way.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Enjoy your delicious pizza!",
  },
] as const;

export function getTrackingStep(status: OrderStatus): number {
  return TRACKING_STEPS.findIndex(
    (step) => step.status === status
  );
}

export function isTerminalOrder(status: OrderStatus): boolean {
  return status === "delivered" || status === "cancelled";
}

export function getOrderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABELS[status];
}
