import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  authenticate,
  authorize,
  type AuthRequest,
} from "../middlewares/auth.middleware.js";
import {
  register,
  login,
  adminLogin,
  verify,
  forgot,
  reset,
  resend,
} from "../controllers/auth.controller.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

const emailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many email requests. Try again later.",
  },
});

router.post("/register", emailLimiter, register);
router.post("/login", authLimiter, login);
router.post("/admin/login", authLimiter, adminLogin);
router.post("/verify-email", authLimiter, verify);
router.post("/forgot-password", emailLimiter, forgot);
router.post("/reset-password", authLimiter, reset);
router.post("/resend-verification", emailLimiter, resend);

router.get("/me", authenticate, (req: AuthRequest, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    user: req.user,
  });
});

router.get(
  "/admin/check",
  authenticate,
  authorize("admin"),
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
      user: req.user,
    });
  }
);
export default router;