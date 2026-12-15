import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { ArrowRight, AlertCircle } from "lucide-react";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import {
  loginSchema,
  type LoginFormData,
} from "../../validators/auth.validator";

import "./auth-pages.css";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [serverError, setServerError] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError("");
    setNeedsVerification(false);

    try {
      await login(data);
      navigate("/", { replace: true });
    } catch (error) {
      if (isAxiosError(error)) {
        setServerError(
          error.response?.data?.message ||
            "Unable to sign in. Please try again."
        );

        if (error.response?.status === 403) {
          setNeedsVerification(true);
        }
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-page-header">
        <span className="auth-eyebrow">WELCOME BACK</span>

        <h2>Good to see you!</h2>

        <p>Sign in to order your favorite pizza.</p>
      </header>

      {serverError && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={20} aria-hidden="true" />

          <div>
            <p>{serverError}</p>

            {needsVerification && (
              <Link to="/resend-verification">
                Resend verification email
              </Link>
            )}
          </div>
        </div>
      )}

      <form
        className="auth-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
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

        <div className="auth-form-options">
          <Link to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}

          {!isSubmitting && (
            <ArrowRight size={18} aria-hidden="true" />
          )}
        </Button>
      </form>

      <p className="auth-switch">
        New to PizzaCraft?{" "}
        <Link to="/register">Create an account</Link>
      </p>

      <div className="auth-divider">
        <span>Staff access</span>
      </div>

      <Link to="/admin/login" className="auth-admin-link">
        Admin portal
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}