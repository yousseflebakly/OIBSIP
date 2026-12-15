import { createHash } from "node:crypto";

export function createRequestHash(
  payload: unknown
): string {
  return createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
}

export function isValidIdempotencyKey(
  key: unknown
): key is string {
  return (
    typeof key === "string" &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
      key
    )
  );
}