import { useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";

import {
  ArrowLeft,
  MapPin,
  CreditCard,
  ShieldCheck,
  CheckCircle,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";

import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/formatPrice";
import { createOrderPayload } from "../utils/createOrderPayload";

import { MockPaymentModal } from "../components/payment/MockPaymentModal";
import { paymentApi } from "../api/payment.api";
import { loadRazorpay } from "../utils/loadRazorpay";
import { clearOrderIdempotencyKeys } from "../utils/orderIdempotency";
import type { MockPaymentSession, MockPaymentOutcome } from "../types/payment.types";

import { orderApi } from "../api/order.api";
import type { Order } from "../types/order.types";

import {
  checkoutSchema,
  type CheckoutFormData,
} from "../validators/checkout.validator";

import "./checkout.css";

export function CheckoutPage() {
  const { user, token } = useAuth();
  const { items, subtotal, itemCount, clearCart } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submittingRef = useRef(false);
  const paymentRef = useRef(false);
  const [payment, setPayment] = useState<MockPaymentSession | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  function finishPayment(updated: Order) {
    setOrder(updated);
    setPayment(null);
    if (updated.paymentStatus === "paid") {
      clearCart();
      if (user) clearOrderIdempotencyKeys(user.userId);
    }
  }

  function paymentMessage(err: unknown) {
    return axios.isAxiosError(err)
      ? err.response?.data?.message ?? "Unable to confirm payment. Please retry."
      : err instanceof Error ? err.message : "Payment could not be confirmed.";
  }

  function unlockPayment() {
    paymentRef.current = false;
    setIsPaying(false);
  }

  async function startPayment() {
    if (!order || !token || paymentRef.current || order.paymentStatus !== "pending") return;
    paymentRef.current = true;
    setIsPaying(true);
    setPaymentError(null);
    try {
      const current = await orderApi.getOrder(order._id, token);
      if (current.paymentStatus !== "pending" || current.status !== "pending") {
        finishPayment(current);
        unlockPayment();
        return;
      }
      const session = await paymentApi.initiate(order._id, token);
      if (session.mode === "mock") {
        setPayment(session);
        unlockPayment();
        return;
      }
      if (!(await loadRazorpay()) || !window.Razorpay) {
        throw new Error("Unable to load Razorpay checkout.");
      }
      const checkout = new window.Razorpay({
        key: session.keyId,
        amount: session.amount,
        currency: session.currency,
        name: "PizzaCraft",
        description: "Pizza order - test mode",
        order_id: session.razorpayOrderId,
        theme: { color: "#e63946" },
        handler: (response) => {
          void (async () => {
            try {
              const updated = await paymentApi.verify({
                orderId: session.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }, token);
              finishPayment(updated);
            } catch (err) {
              setPaymentError(paymentMessage(err));
            } finally {
              unlockPayment();
            }
          })();
        },
        modal: { ondismiss: () => {
          setPaymentError("Checkout closed. Payment has not been confirmed.");
          unlockPayment();
        } },
      });
      checkout.open();
    } catch (err) {
      setPaymentError(paymentMessage(err));
      unlockPayment();
    }
  }

  async function completeMock(outcome: MockPaymentOutcome) {
    if (!payment || !token || paymentRef.current) return;
    paymentRef.current = true;
    setIsPaying(true);
    setPaymentError(null);
    try {
      const updated = await paymentApi.completeMock(payment.orderId, outcome, token);
      finishPayment(updated);
    } catch (err) {
      try {
        const current = await orderApi.getOrder(payment.orderId, token);
        if (current.paymentStatus !== "pending" || current.status !== "pending") {
          finishPayment(current);
          return;
        }
      } catch { /* Keep the session available for retry. */ }
      setPaymentError(paymentMessage(err));
    } finally {
      unlockPayment();
    }
  }

  function retryOrder() {
    if (!user || !order || order.status !== "cancelled") return;
    clearOrderIdempotencyKeys(user.userId);
    setOrder(null);
    setPaymentError(null);
    setError(null);
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name ?? "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      notes: "",
    },
  });

  const deliveryFee = order?.deliveryFee ?? 4900;
  const displayedSubtotal = order?.subtotal ?? subtotal;
  const total = order?.total ?? subtotal + deliveryFee;

  const onSubmit = async (data: CheckoutFormData) => {
   if (
  !token ||
  !user ||
  order ||
  submittingRef.current
) {
  return;
}
    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = createOrderPayload(items, data);

      const createdOrder = await orderApi.createOrder(
  payload,
  token,
  user.userId
);

      setOrder(createdOrder);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Unable to create your order. Please try again."
        );
      } else {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && !order) {
    return <Navigate to="/cart" replace />;
  }

  const fieldsDisabled = isSubmitting || !!order;

  return (
    <div className="checkout-page">
      <Navbar />

      <main className="checkout-container">
        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={18} />
          Back to Cart
        </Link>

        <header className="checkout-heading">
          <span>ALMOST THERE</span>
          <h1>Checkout.</h1>
          <p>
            Fresh pizza is just a few steps away.
          </p>
        </header>

        <div className="checkout-grid">
          <form
            className="checkout-form"
            onSubmit={(event) => {
  void handleSubmit(onSubmit)(event);
}}
            noValidate
          >
            <section className="checkout-panel">
              <div className="checkout-section-title">
                <MapPin size={24} />

                <div>
                  <h2>Delivery Details</h2>
                  <p>
                    Where should we deliver your pizza?
                  </p>
                </div>
              </div>

              <fieldset
                className="checkout-fields"
                disabled={fieldsDisabled}
              >
                <div className="checkout-field">
                  <label htmlFor="fullName">
                    Full Name
                  </label>

                  <input
                    id="fullName"
                    autoComplete="name"
                    placeholder="Your full name"
                    {...register("fullName")}
                    aria-invalid={!!errors.fullName}
                  />

                  {errors.fullName && (
                    <small role="alert">
                      {errors.fullName.message}
                    </small>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+919876543210"
                    {...register("phone")}
                    aria-invalid={!!errors.phone}
                  />

                  {errors.phone && (
                    <small role="alert">
                      {errors.phone.message}
                    </small>
                  )}
                </div>

                <div className="checkout-field checkout-full">
                  <label htmlFor="address">
                    Delivery Address
                  </label>

                  <textarea
                    id="address"
                    rows={3}
                    autoComplete="street-address"
                    placeholder="Street, building, apartment..."
                    {...register("address")}
                    aria-invalid={!!errors.address}
                  />

                  {errors.address && (
                    <small role="alert">
                      {errors.address.message}
                    </small>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="city">City</label>

                  <input
                    id="city"
                    autoComplete="address-level2"
                    placeholder="Your city"
                    {...register("city")}
                    aria-invalid={!!errors.city}
                  />

                  {errors.city && (
                    <small role="alert">
                      {errors.city.message}
                    </small>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="postalCode">
                    PIN Code
                  </label>

                  <input
                    id="postalCode"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="110001"
                    {...register("postalCode")}
                    aria-invalid={!!errors.postalCode}
                  />

                  {errors.postalCode && (
                    <small role="alert">
                      {errors.postalCode.message}
                    </small>
                  )}
                </div>

                <div className="checkout-field checkout-full">
                  <label htmlFor="notes">
                    Delivery Notes (Optional)
                  </label>

                  <textarea
                    id="notes"
                    rows={3}
                    placeholder="Any special instructions?"
                    {...register("notes")}
                    aria-invalid={!!errors.notes}
                  />

                  {errors.notes && (
                    <small role="alert">
                      {errors.notes.message}
                    </small>
                  )}
                </div>
              </fieldset>
            </section>

            <section className="checkout-panel">
              <div className="checkout-section-title">
                <CreditCard size={24} />

                <div>
                  <h2>Payment Method</h2>
                  <p>Online payment</p>
                </div>
              </div>

              <div className="checkout-payment">
                <CreditCard size={28} />

                <div>
                  <strong>Online Payment Gateway</strong>
                  <p>
                    Demo or Razorpay test checkout. No real charges.
                  </p>
                </div>

                <span>TEST MODE</span>
              </div>

              {!order ? (
                <button type="submit" className="checkout-submit" disabled={isSubmitting}>
                  {isSubmitting ? <><LoaderCircle size={18} className="checkout-spinner" /> Creating Order...</> : "Create Order"}
                </button>
              ) : order.paymentStatus === "paid" ? (
               <Link
  to={`/orders/${order._id}`}
  className="checkout-submit"
>
  Track Your Order
</Link>
              ) : order.status === "cancelled" ? (
                <button type="button" className="checkout-submit" onClick={retryOrder}>Try Again</button>
              ) : (
                <button type="button" className="checkout-submit" disabled={isPaying || !!payment} onClick={() => void startPayment()}>
                  {isPaying ? "Processing..." : `Pay Now · ${formatPrice(order.total)}`}
                </button>
              )}

              {paymentError && !payment && (
                <div className="checkout-error" role="alert">{paymentError}</div>
              )}

              {error && (
                <div
                  className="checkout-error"
                  role="alert"
                >
                  <AlertCircle size={20} />
                  <span>{error}</span>
                </div>
              )}

              {order && (
                <div
                  className={order.status === "cancelled" ? "checkout-error" : "checkout-success"}
                  role="status"
                >
                  {order.status === "cancelled" ? <AlertCircle size={22} /> : <CheckCircle size={22} />}

                  <div>
                    <strong>
                      {order.paymentStatus === "paid" ? "Payment successful!" : order.status === "cancelled" ? "Payment not completed" : "Order created successfully!"}
                    </strong>

                    <p>
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>

                    <p>
                      {order.paymentStatus === "paid" ? "Your order has been received." : order.status === "cancelled" ? "Your cart is saved. You can try again." : "Awaiting payment."}
                    </p>
                  </div>
                </div>
              )}
            </section>
          </form>

          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            <p className="checkout-item-count">
              {order
                ? order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )
                : itemCount}{" "}
              items
            </p>

            <div className="checkout-items">
              {order
                ? order.items.map((item, index) => (
                    <div
                      className="checkout-item"
                      key={index}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                      />

                      <div>
                        <strong>{item.name}</strong>
                        <p>Quantity: {item.quantity}</p>
                      </div>

                      <strong>
                        {formatPrice(item.totalPrice)}
                      </strong>
                    </div>
                  ))
                : items.map((item) => (
                    <div
                      className="checkout-item"
                      key={item.id}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                      />

                      <div>
                        <strong>{item.name}</strong>
                        <p>Quantity: {item.quantity}</p>
                      </div>

                      <strong>
                        {formatPrice(
                          item.unitPrice * item.quantity
                        )}
                      </strong>
                    </div>
                  ))}
            </div>

            <div className="checkout-summary-row">
              <span>Subtotal</span>
              <strong>
                {formatPrice(displayedSubtotal)}
              </strong>
            </div>

            <div className="checkout-summary-row">
              <span>Delivery Fee</span>
              <strong>
                {formatPrice(deliveryFee)}
              </strong>
            </div>

            <div className="checkout-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <div className="checkout-secure">
              <ShieldCheck size={20} />

              <span>
                {order
                  ? "Order total verified by our server."
                  : "Your final total will be verified by our server."}
              </span>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
      {payment && (
        <MockPaymentModal payment={payment} isProcessing={isPaying} error={paymentError} onComplete={(outcome) => void completeMock(outcome)} />
      )}
    </div>
  );
}