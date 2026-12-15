import type { CartItem } from "../types/cart.types";
import type { DeliveryDetails } from "../types/checkout.types";

import type {
  CreateOrderInput,
  OrderItemInput,
} from "../types/order.types";

export function createOrderPayload(
  items: CartItem[],
  deliveryDetails: DeliveryDetails
): CreateOrderInput {
  const orderItems = items.map(
    (item): OrderItemInput => {
      if (item.type === "menu") {
        return {
          type: "menu",
          pizzaId: item.pizzaId,
          quantity: item.quantity,
        };
      }

      const { base, sauce, cheese, vegetables } =
        item.selection;

      if (!base || !sauce || !cheese) {
        throw new Error(
          "Your custom pizza is incomplete."
        );
      }

      return {
        type: "custom",
        baseId: base._id,
        sauceId: sauce._id,
        cheeseId: cheese._id,
        vegetableIds: vegetables.map(
          (vegetable) => vegetable._id
        ),
        quantity: item.quantity,
      };
    }
  );
  
  return {
    items: orderItems,
    deliveryDetails,
  };
}