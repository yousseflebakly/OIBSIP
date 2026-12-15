import { forwardRef, useId, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

import "./ui.css";

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { label, error, type = "text", id, className = "", ...props },
    ref
  ) {
    const generatedId = useId();
    const inputId = id || generatedId;

    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";

    return (
      <div className="input-group">
        <label htmlFor={inputId} className="input-label">
          {label}
        </label>

        <div className="input-wrapper">
          <input
            {...props}
            ref={ref}
            id={inputId}
            type={isPassword && showPassword ? "text" : type}
            className={`input-field ${
              error ? "input-error" : ""
            } ${isPassword ? "input-password" : ""} ${className}`}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
          />

          {isPassword && (
            <button
              type="button"
              className="input-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}
        </div>

        {error && (
          <span
            id={`${inputId}-error`}
            className="input-error-message"
            role="alert"
          >
            {error}
          </span>
        )}
      </div>
    );
  }
);