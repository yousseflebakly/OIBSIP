import { Request, Response, NextFunction } from "express";
import { User } from "../models/user.model.js";
import { verifyToken } from "../utils/jwt.js";

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    name: string;
    email: string;
    role: "user" | "admin";
    isVerified: boolean;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const token = authorization.slice(7).trim();

  let payload: ReturnType<typeof verifyToken>;

  try {
    payload = verifyToken(token);
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
    return;
  }

  try {
   const user = await User.findById(payload.userId)
  .select("name email role isVerified tokenVersion")
  .lean();

    if (
      !user ||
      !user.isVerified ||
      (user.tokenVersion ?? 0) !== payload.tokenVersion ||
      user.role !== payload.role
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid or revoked session",
      });
      return;
    }

    req.user = {
  userId: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
};

    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (
  ...roles: Array<"user" | "admin">
) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Access denied",
      });
      return;
    }

    next();
  };
};