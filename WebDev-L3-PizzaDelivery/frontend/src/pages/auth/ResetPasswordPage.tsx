import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { KeyRound, CircleCheck, AlertCircle } from "lucide-react";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { authApi } from "../../api/auth.api";

import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "../../validators/auth.validator";

import "./auth-pages.css";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [serverError, setServerError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) return;

    setServerError("");

    try {
      await authApi.resetPassword({
        token,
        password: data.password,
      });

      setIsSuccess(true);
    } catch (error) {
      setServerError(
        isAxiosError(error)
          ? error.response?.data?.message ||
              "Unable to reset your password."
          : "Something went wrong. Please try again."
      );
    }
  };

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return (
      <div className="auth-page auth-result">
        <div className="auth-result-icon auth-result-icon-error">
          <AlertCircle size={36} aria-hidden="true" />
        </div>

        <header className="auth-page-header">
          <h2>Invalid reset link</h2>
          <p>Please request a new password reset link.</p>
        </header>

        <Link
          to="/forgot-password"
          className="btn btn-primary btn-full"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="auth-page auth-result">
        <div className="auth-result-icon">
          <CircleCheck size={36} aria-hidden="true" />
        </div>

        <header className="auth-page-header">
          <h2>Password updated!</h2>
          <p>
            Your password has been successfully changed.
            You can now sign in with your new password.
          </p>
        </header>

        <Link
          to="/login"
          className="btn btn-primary btn-full"
        >
          Continue to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-result-icon auth-key-icon">
        <KeyRound size={36} aria-hidden="true" />
      </div>

      <header className="auth-page-header">
        <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
        <h2>Create a new password</h2>
        <p>Choose a strong password to secure your account.</p>
      </header>

      {serverError && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={20} aria-hidden="true" />
          <div>
            <p>{serverError}</p>
            <Link to="/forgot-password">
              Request a new reset link
            </Link>
          </div>
        </div>
      )}

      <form
        className="auth-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="Enter your new password"
          error={errors.password?.message}
          {...register("password")}
        />

        <p className="auth-password-hint">
          Use at least 8 characters, including uppercase,
          lowercase letters and a number.
        </p>

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your new password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting
            ? "Updating password..."
            : "Reset password"}
        </Button>
      </form>

      <Link to="/login" className="auth-back-link">
        Back to sign in
      </Link>
    </div>
  );
}