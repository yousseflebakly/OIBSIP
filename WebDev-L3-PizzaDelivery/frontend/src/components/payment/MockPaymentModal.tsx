import {
  CreditCard,
  ShieldCheck,
  CheckCircle,
  XCircle,
  LoaderCircle,
} from "lucide-react";

import type {
  MockPaymentSession,
  MockPaymentOutcome,
} from "../../types/payment.types";

import { formatPrice } from "../../utils/formatPrice";

import "./payment.css";

interface MockPaymentModalProps {
  payment: MockPaymentSession;
  isProcessing: boolean;
  error: string | null;
  onComplete: (outcome: MockPaymentOutcome) => void;
}

export function MockPaymentModal({
  payment,
  isProcessing,
  error,
  onComplete,
}: MockPaymentModalProps) {
  return (
    <div className="payment-overlay">
      <section
        className="payment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
        aria-busy={isProcessing}
      >
        <header className="payment-modal-header">
          <div className="payment-brand">
            <CreditCard size={26} />

            <div>
              <h2 id="payment-title">PizzaCraft</h2>
              <p>Payment Gateway</p>
            </div>
          </div>

          <span className="payment-test-badge">
            DEMO MODE
          </span>
        </header>

        <div className="payment-amount">
          <p>Amount to pay</p>

          <h3>{formatPrice(payment.amount)}</h3>

          <span>
            Order #
            {payment.orderId.slice(-8).toUpperCase()}
          </span>
        </div>

        <div className="payment-demo-notice">
          <ShieldCheck size={24} />

          <div>
            <strong>Payment Simulation</strong>
            <p>No real money will be charged.</p>
          </div>
        </div>

        {error && (
          <div className="payment-error" role="alert">
            {error}
          </div>
        )}

        <div className="payment-actions">
          <button
            type="button"
            className="payment-success-button"
            disabled={isProcessing}
            autoFocus
            onClick={() => onComplete("success")}
          >
            {isProcessing ? (
              <LoaderCircle
                size={20}
                className="payment-spinner"
              />
            ) : (
              <CheckCircle size={20} />
            )}

            {isProcessing
              ? "Processing..."
              : "Simulate Successful Payment"}
          </button>

          <button
            type="button"
            className="payment-failure-button"
            disabled={isProcessing}
            onClick={() => onComplete("failed")}
          >
            <XCircle size={20} />
            Simulate Failed Payment
          </button>

          <button
            type="button"
            className="payment-cancel-button"
            disabled={isProcessing}
            onClick={() => onComplete("cancelled")}
          >
            Cancel Payment
          </button>
        </div>

        <footer className="payment-modal-footer">
          <ShieldCheck size={16} />
          PizzaCraft · Demo Payment Environment
        </footer>
      </section>
    </div>
  );
}