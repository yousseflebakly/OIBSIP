import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  AlertCircle,
  MailCheck,
  KeyRound,
} from "lucide-react";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { authApi } from "../../api/auth.api";

import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from "../../validators/auth.validator";

import "./auth-pages.css";

export function ForgotPasswordPage() {
  const [serverError, setServerError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setServerError("");

    try {
      await authApi.forgotPassword(data);
      setIsSuccess(true);
    } catch (error) {
      setServerError(
        isAxiosError(error)
          ? error.response?.data?.message ||
              "Unable to send reset link. Please try again."
          : "Something went wrong. Please try again."
      );
    }
  };

  if (isSuccess) {
    return (
      <div className="auth-page auth-result">
        <div className="auth-result-icon">
          <MailCheck size={36} aria-hidden="true" />
        </div>

        <header className="auth-page-header">
          <h2>Check your inbox!</h2>

          <p role="status">
            If an eligible account exists with this email,
            you will receive a password reset link shortly.
          </p>

          <p>
            The reset link expires in 15 minutes.
            Remember to check your spam folder.
          </p>
        </header>

        <Link
          to="/login"
          className="btn btn-primary btn-full"
        >
          Back to sign in
        </Link>

        <Button
          variant="outline"
          fullWidth
          onClick={() => setIsSuccess(false)}
        >
          Try another email
        </Button>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-result-icon auth-key-icon">
        <KeyRound size={36} aria-hidden="true" />
      </div>

      <header className="auth-page-header">
        <span className="auth-eyebrow">
          ACCOUNT RECOVERY
        </span>

        <h2>Forgot your password?</h2>

        <p>
          No worries! Enter your email address and we'll
          help you reset your password.
        </p>
      </header>

      {serverError && (
        <div
          className="auth-alert auth-alert-error"
          role="alert"
        >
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
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting
            ? "Sending reset link..."
            : "Send reset link"}
        </Button>
      </form>

      <Link to="/login" className="auth-back-link">
        <ArrowLeft size={18} aria-hidden="true" />
        Back to sign in
      </Link>
    </div>
  );
}