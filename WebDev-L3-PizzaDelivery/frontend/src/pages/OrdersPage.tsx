
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Package,
  AlertCircle,
} from "lucide-react";

import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";

import { useAuth } from "../hooks/useAuth";
import { orderApi } from "../api/order.api";

import type { Order } from "../types/order.types";

import { formatPrice } from "../utils/formatPrice";
import { getOrderStatusLabel } from "../utils/orderStatus";

import "./orders.css";

interface OrdersState {
  token: string;
  orders: Order[];
  error: string | null;
}

export function OrdersPage() {
  const { token } = useAuth();

  const [result, setResult] =
    useState<OrdersState | null>(null);

  useEffect(() => {
    if (!token) return;

    const currentToken = token;
    let active = true;

    async function fetchOrders() {
      try {
        const orders = await orderApi.getOrders(
          currentToken
        );

        if (!active) return;

        setResult({
          token: currentToken,
          orders,
          error: null,
        });
      } catch {
        if (!active) return;

        setResult({
          token: currentToken,
          orders: [],
          error: "Unable to load your orders.",
        });
      }
    }

    void fetchOrders();

    return () => {
      active = false;
    };
  }, [token]);

  const currentResult =
    result?.token === token ? result : null;

  const orders = currentResult?.orders ?? [];
  const error = currentResult?.error ?? null;
  const isLoading = !!token && !currentResult;

  return (
    <div className="orders-page">
      <Navbar />

      <main className="orders-container">
        <Link to="/" className="orders-back">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <header className="orders-heading">
          <span>YOUR PIZZA JOURNEY</span>
          <h1>My Orders.</h1>
          <p>
            View your order history and track your
            latest deliveries.
          </p>
        </header>

        {isLoading && (
          <div className="orders-empty" role="status">
            <div className="orders-spinner" />
            <p>Loading your orders...</p>
          </div>
        )}

        {error && (
          <div className="orders-error" role="alert">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {!isLoading && !error && orders.length === 0 && (
          <div className="orders-empty">
            <Package size={56} />

            <h2>No orders yet</h2>

            <p>
              Your delicious pizza orders will appear here.
            </p>

            <Link to="/" className="orders-button">
              Explore Our Menu
            </Link>
          </div>
        )}

        {!isLoading && !error && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <article
                key={order._id}
                className="orders-card"
              >
                <div className="orders-card-header">
                  <div>
                    <h2>
                      Order #{order._id.slice(-8).toUpperCase()}
                    </h2>

                    <p>
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`orders-status orders-status--${order.status}`}
                  >
                    {getOrderStatusLabel(order.status)}
                  </span>
                </div>

                <div className="orders-items">
                  {order.items.map((item, index) => (
                    <div
                      className="orders-item"
                      key={`${item.name}-${index}`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                        loading="lazy"
                      />

                      <div>
                        <strong>{item.name}</strong>
                        <p>Quantity: {item.quantity}</p>
                      </div>

                      <strong>
                        {formatPrice(item.totalPrice)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="orders-card-footer">
                  <div>
                    <span>Order Total</span>
                    <h3>{formatPrice(order.total)}</h3>
                  </div>

                  <Link
                    to={`/orders/${order._id}`}
                    className="orders-button"
                  >
                    {order.status === "cancelled" ||
                    order.status === "delivered" ||
                    order.status === "pending"
                      ? "View Details"
                      : "Track Order"}

                    <ArrowRight size={18} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
