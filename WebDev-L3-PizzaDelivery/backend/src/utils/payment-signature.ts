import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  if (!/^[a-fA-F0-9]{64}$/.test(signature)) {
    return false;
  }

  const expectedSignature = createHmac(
    "sha256",
    secret
  )
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return timingSafeEqual(
    Buffer.from(expectedSignature, "hex"),
    Buffer.from(signature, "hex")
  );
}