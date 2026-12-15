import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { AuthLayout } from "./layouts/AuthLayout";
import { ProtectedRoute } from "./routes/ProtectedRoute";

const HomePage = lazy(() =>
  import("./pages/HomePage").then((module) => ({
    default: module.HomePage,
  }))
);

const CartPage = lazy(() =>
  import("./pages/CartPage").then((module) => ({
    default: module.CartPage,
  }))
);

const PizzaBuilderPage = lazy(() =>
  import("./pages/PizzaBuilderPage").then((module) => ({
    default: module.PizzaBuilderPage,
  }))
);

const CheckoutPage = lazy(() =>
  import("./pages/CheckoutPage").then((module) => ({
    default: module.CheckoutPage,
  }))
);

const OrdersPage = lazy(() =>
  import("./pages/OrdersPage").then((module) => ({
    default: module.OrdersPage,
  }))
);

const OrderTrackingPage = lazy(() =>
  import("./pages/OrderTrackingPage").then((module) => ({
    default: module.OrderTrackingPage,
  }))
);

const AdminDashboardPage = lazy(() =>
  import("./pages/AdminDashboardPage").then((module) => ({
    default: module.AdminDashboardPage,
  }))
);

const LoginPage = lazy(() =>
  import("./pages/auth/LoginPage").then((module) => ({
    default: module.LoginPage,
  }))
);

const RegisterPage = lazy(() =>
  import("./pages/auth/RegisterPage").then((module) => ({
    default: module.RegisterPage,
  }))
);

const VerifyEmailPage = lazy(() =>
  import("./pages/auth/VerifyEmailPage").then((module) => ({
    default: module.VerifyEmailPage,
  }))
);

const ForgotPasswordPage = lazy(() =>
  import("./pages/auth/ForgotPasswordPage").then((module) => ({
    default: module.ForgotPasswordPage,
  }))
);

const ResetPasswordPage = lazy(() =>
  import("./pages/auth/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage,
  }))
);

const ResendVerificationPage = lazy(() =>
  import("./pages/auth/ResendVerificationPage").then((module) => ({
    default: module.ResendVerificationPage,
  }))
);

const AdminLoginPage = lazy(() =>
  import("./pages/auth/AdminLoginPage").then((module) => ({
    default: module.AdminLoginPage,
  }))
);

function RouteLoading() {
  return (
    <div
      className="route-loading"
      role="status"
      aria-live="polite"
    >
      <div
        className="route-loading-spinner"
        aria-hidden="true"
      />

      <h2>PizzaCraft</h2>
      <p>Loading your experience...</p>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/register"
            element={<RegisterPage />}
          />

          <Route
            path="/verify-email"
            element={<VerifyEmailPage />}
          />

          <Route
            path="/forgot-password"
            element={<ForgotPasswordPage />}
          />

          <Route
            path="/reset-password"
            element={<ResetPasswordPage />}
          />

          <Route
            path="/resend-verification"
            element={<ResendVerificationPage />}
          />

          <Route
            path="/admin/login"
            element={<AdminLoginPage />}
          />
        </Route>

        <Route element={<ProtectedRoute role="user" />}>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/checkout"
            element={<CheckoutPage />}
          />

          <Route
            path="/build-pizza"
            element={<PizzaBuilderPage />}
          />

          <Route path="/cart" element={<CartPage />} />

          <Route
            path="/orders"
            element={<OrdersPage />}
          />

          <Route
            path="/orders/:orderId"
            element={<OrderTrackingPage />}
          />
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route
            path="/admin"
            element={<AdminDashboardPage />}
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </Suspense>
  );
}