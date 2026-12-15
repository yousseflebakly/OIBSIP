import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  MailCheck,
  CircleCheck,
  CircleX,
  ArrowRight,
} from "lucide-react";

import { authApi } from "../../api/auth.api";
import { Button } from "../../components/ui/Button";

import "./auth-pages.css";

type VerificationStatus = "idle" | "loading" | "success" | "error";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<VerificationStatus>(
    token && /^[a-f0-9]{64}$/.test(token) ? "idle" : "error"
  );

  const [message, setMessage] = useState(
    token && /^[a-f0-9]{64}$/.test(token)
      ? "Confirm your email address to activate your account."
      : "Invalid or missing verification token."
  );

  const handleVerification = async () => {
    if (!token || status !== "idle") return;

    setStatus("loading");

    try {
      const response = await authApi.verifyEmail(token);

      setMessage(response.message);
      setStatus("success");
    } catch (error) {
      setStatus("error");

      setMessage(
        isAxiosError(error)
          ? error.response?.data?.message ||
              "Unable to verify your email."
          : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div className="auth-page auth-result">
      <div
        className={`auth-result-icon ${
          status === "error" ? "auth-result-icon-error" : ""
        }`}
      >
        {status === "success" ? (
          <CircleCheck size={36} aria-hidden="true" />
        ) : status === "error" ? (
          <CircleX size={36} aria-hidden="true" />
        ) : (
          <MailCheck size={36} aria-hidden="true" />
        )}
      </div>

      <header className="auth-page-header">
        <span className="auth-eyebrow">
          EMAIL VERIFICATION
        </span>

        <h2>
          {status === "success"
            ? "You're all set!"
            : status === "error"
              ? "Verification failed"
              : "Verify your email"}
        </h2>

        <p role="status">{message}</p>
      </header>

      {(status === "idle" || status === "loading") && (
        <Button
          fullWidth
          isLoading={status === "loading"}
          onClick={handleVerification}
        >
          {status === "loading"
            ? "Verifying..."
            : "Verify email address"}
        </Button>
      )}

      {status === "success" && (
        <Link
          to="/login"
          className="btn btn-primary btn-full"
        >
          Continue to sign in
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}

      {status === "error" && (
        <>
          <Link
            to="/resend-verification"
            className="btn btn-primary btn-full"
          >
            Request a new link
          </Link>

          <Link to="/login">Back to sign in</Link>
        </>
      )}
    </div>
  );
}