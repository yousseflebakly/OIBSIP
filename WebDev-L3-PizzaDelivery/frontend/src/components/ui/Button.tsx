import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";

import "./ui.css";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline";
  isLoading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = "primary",
  isLoading = false,
  fullWidth = false,
  disabled,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`btn btn-${variant} ${
        fullWidth ? "btn-full" : ""
      } ${className}`}
    >
      {isLoading && (
        <LoaderCircle
          size={18}
          className="btn-spinner"
          aria-hidden="true"
        />
      )}

      {children}
    </button>
  );
}