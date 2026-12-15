import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { ArrowRight, AlertCircle, MailCheck } from "lucide-react";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { authApi } from "../../api/auth.api";

import {
  registerSchema,
  type RegisterFormData,
} from "../../validators/auth.validator";

import "./auth-pages.css";

export function RegisterPage() {
  const [serverError, setServerError] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [emailSent, setEmailSent] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError("");

    try {
      const response = await authApi.register({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      setEmailSent(response.emailSent !== false);
      setRegisteredEmail(data.email);
    } catch (error) {
      if (isAxiosError(error)) {
        setServerError(
          error.response?.data?.message ||
            "Unable to create your account. Please try again."
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  };

  if (registeredEmail) {
    return (
      <div className="auth-page auth-result">
        <div className="auth-result-icon">
          <MailCheck size={36} aria-hidden="true" />
        </div>

        <header className="auth-page-header">
          <h2>
            {emailSent
              ? "Check your inbox!"
              : "Account created!"}
          </h2>

          {emailSent ? (
            <p>
              We sent a verification link to{" "}
              <strong>{registeredEmail}</strong>.
              Please verify your email before signing in.
            </p>
          ) : (
            <p>
              Your account was created, but we could not send
              the verification email. Please request a new one.
            </p>
          )}
        </header>

        <Link to="/login" className="btn btn-primary btn-full">
          Back to sign in
          <ArrowRight size={18} aria-hidden="true" />
        </Link>

        <p className="auth-switch">
          Didn't receive the email?{" "}
          <Link to="/resend-verification">
            Resend verification
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <header className="auth-page-header">
        <span className="auth-eyebrow">JOIN THE FAMILY</span>

        <h2>Create your account</h2>

        <p>Fresh pizza is just a few clicks away.</p>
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
          label="Full name"
          placeholder="Enter your full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />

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
          placeholder="Create a strong password"
          autoComplete="new-password"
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
          placeholder="Repeat your password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting
            ? "Creating account..."
            : "Create account"}

          {!isSubmitting && (
            <ArrowRight size={18} aria-hidden="true" />
          )}
        </Button>
      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}