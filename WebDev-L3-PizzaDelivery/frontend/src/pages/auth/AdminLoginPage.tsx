import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import {
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";

import {
  loginSchema,
  type LoginFormData,
} from "../../validators/auth.validator";

import "./auth-pages.css";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { adminLogin } = useAuth();

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError("");

    try {
      await adminLogin(data);
      navigate("/admin", { replace: true });
    } catch (error) {
      setServerError(
        isAxiosError(error)
          ? error.response?.data?.message ||
              "Unable to sign in to the admin portal."
          : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-result-icon auth-admin-icon">
        <ShieldCheck size={36} aria-hidden="true" />
      </div>

      <header className="auth-page-header">
        <span className="auth-eyebrow">AUTHORIZED STAFF ONLY</span>

        <h2>Admin portal</h2>

        <p>
          Sign in to manage orders, inventory,
          and PizzaCraft operations.
        </p>
      </header>

      {serverError && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={20} aria-hidden="true" />
          <p>{serverError}</p>
        </div>
      )}

      <form
        className="auth-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <Input
          label="Admin email"
          type="email"
          placeholder="Enter your admin email"
          autoComplete="username"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button
          type="submit"
          variant="secondary"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Access dashboard"}

          {!isSubmitting && (
            <ArrowRight size={18} aria-hidden="true" />
          )}
        </Button>
      </form>

      <div className="auth-security-note">
        <ShieldCheck size={20} aria-hidden="true" />

        <p>
          This portal is restricted to authorized
          administrators only.
        </p>
      </div>

      <Link to="/login" className="auth-back-link">
        <ArrowLeft size={18} aria-hidden="true" />
        Back to customer sign in
      </Link>
    </div>
  );
}