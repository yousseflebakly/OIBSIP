import type {
  CreateOrderInput,
} from "../types/order.types";

async function hashPayload(
  payload: CreateOrderInput
): Promise<string> {
  const encoded = new TextEncoder().encode(
    JSON.stringify(payload)
  );

  const buffer = await crypto.subtle.digest(
    "SHA-256",
    encoded
  );

  return Array.from(new Uint8Array(buffer))
    .map((byte) =>
      byte.toString(16).padStart(2, "0")
    )
    .join("");
}

export async function getOrderIdempotencyKey(
  userId: string,
  payload: CreateOrderInput
): Promise<string> {
  const hash = await hashPayload(payload);

  const storageKey =
    `pizzacraft_checkout_${userId}_${hash}`;

  const existing = sessionStorage.getItem(
    storageKey
  );

  if (existing) {
    return existing;
  }

  const key = crypto.randomUUID();

  sessionStorage.setItem(storageKey, key);

  return key;
}

export function clearOrderIdempotencyKeys(
  userId: string
) {
  const prefix = `pizzacraft_checkout_${userId}_`;

  for (
    let index = sessionStorage.length - 1;
    index >= 0;
    index--
  ) {
    const key = sessionStorage.key(index);

    if (key?.startsWith(prefix)) {
      sessionStorage.removeItem(key);
    }
  }
}