import jwt, { type SignOptions } from "jsonwebtoken";

interface TokenPayload {
  userId: string;
  role: "user" | "admin";
  tokenVersion: number;
}

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or too short");
  }

  return secret;
};

export const generateToken = (
  payload: TokenPayload
): string => {
  const expiresIn = (
    process.env.JWT_EXPIRES_IN || "1d"
  ) as SignOptions["expiresIn"];

  return jwt.sign(payload, getSecret(), {
    expiresIn,
    algorithm: "HS256",
  });
};

export const verifyToken = (
  token: string
): TokenPayload => {
  const decoded = jwt.verify(token, getSecret(), {
    algorithms: ["HS256"],
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    (decoded.role !== "user" && decoded.role !== "admin")
  ) {
    throw new Error("Invalid token payload");
  }
if (
  typeof decoded.tokenVersion !== "number" ||
  !Number.isSafeInteger(decoded.tokenVersion) ||
  decoded.tokenVersion < 0
) {
  throw new Error("Invalid token version");
}
  return {
    userId: decoded.userId,
    role: decoded.role,
    tokenVersion: decoded.tokenVersion,
  };
};