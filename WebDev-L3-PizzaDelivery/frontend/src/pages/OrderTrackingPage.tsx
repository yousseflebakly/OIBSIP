
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  MapPin,
  Radio,
  AlertCircle,
} from "lucide-react";

import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";

import OrderTrackingTimeline from "../components/order/OrderTrackingTimeline";

import { useAuth } from "../hooks/useAuth";
import { useOrderTracking } from "../hooks/useOrderTracking";

import { formatPrice } from "../utils/formatPrice";

import {
  getOrderStatusLabel,
  isTerminalOrder,
} from "../utils/orderStatus";

import "./orders.css";

export function OrderTrackingPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { token } = useAuth();

  const {
    order,
    isLoading,
    isRefreshing,
    error,
  } = useOrderTracking(orderId, token);

  const isLive =
    !!order && !isTerminalOrder(order.status);

  return (
    <div className="orders-page">
      <Navbar />

      <main className="orders-container">
        <Link to="/orders" className="orders-back">
          <ArrowLeft size={18} />
          My Orders
        </Link>

        <header className="orders-heading">
          <span>FOLLOW YOUR PIZZA</span>
          <h1>Track Your Order.</h1>
          <p>
            From our kitchen to your doorstep.
          </p>
        </header>

        {isLoading && (
          <div className="orders-empty" role="status">
            <div className="orders-spinner" />
            <p>Loading your order...</p>
          </div>
        )}

        {error && (
          <div className="orders-error" role="alert">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {!isLoading && !order && (
          <div className="orders-empty">
            <Package size={48} />
            <h2>Order unavailable</h2>
            <Link to="/orders" className="orders-button">
              View My Orders
            </Link>
          </div>
        )}

        {order && (
          <>
            <div className="orders-info-bar">
              <div>
                <span>Order Number</span>
                <h2>
                  #{order._id.slice(-8).toUpperCase()}
                </h2>
                <p>
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>

              <span
                className={`orders-status orders-status--${order.status}`}
                role="status"
              >
                {getOrderStatusLabel(order.status)}
              </span>
            </div>

            <div className="orders-grid">
              <section className="orders-panel">
                <div className="orders-panel-heading">
                  <h2>Order Progress</h2>

                  {isLive && (
                    <span className="orders-live">
                      <Radio size={16} />
                      {error
                        ? "Reconnecting..."
                        : isRefreshing
                          ? "Updating..."
                          : "Live tracking"}
                    </span>
                  )}
                </div>

                <OrderTrackingTimeline
                  status={order.status}
                />

                {isLive && (
                  <p className="orders-hint">
                    Automatically checks for updates
                    every 5 seconds.
                  </p>
                )}
              </section>

              <div className="orders-sidebar">
                <section className="orders-panel">
                  <div className="orders-panel-heading">
                    <h2>Order Summary</h2>
                    <Package size={22} />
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

                  <div className="orders-summary-row">
                    <span>Subtotal</span>
                    <strong>
                      {formatPrice(order.subtotal)}
                    </strong>
                  </div>

                  <div className="orders-summary-row">
                    <span>Delivery Fee</span>
                    <strong>
                      {formatPrice(order.deliveryFee)}
                    </strong>
                  </div>

                  <div className="orders-total">
                    <span>Total</span>
                    <strong>
                      {formatPrice(order.total)}
                    </strong>
                  </div>

                  <div className="orders-summary-row">
                    <span>Payment Status</span>
                    <strong className="orders-payment-status">
                      {order.paymentStatus}
                    </strong>
                  </div>
                </section>

                <section className="orders-panel">
                  <div className="orders-panel-heading">
                    <h2>Delivery Details</h2>
                    <MapPin size={22} />
                  </div>

                  <address className="orders-address">
                    <strong>
                      {order.deliveryDetails.fullName}
                    </strong>
                    <p>{order.deliveryDetails.phone}</p>
                    <p>{order.deliveryDetails.address}</p>
                    <p>
                      {order.deliveryDetails.city},{" "}
                      {order.deliveryDetails.postalCode}
                    </p>

                    {order.deliveryDetails.notes && (
                      <p>
                        Notes: {order.deliveryDetails.notes}
                      </p>
                    )}
                  </address>
                </section>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
