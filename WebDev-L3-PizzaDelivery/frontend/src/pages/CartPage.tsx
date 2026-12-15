import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/formatPrice";

import "./cart.css";

export function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    removeItem,
    updateQuantity,
  } = useCart();

  const deliveryFee = items.length > 0 ? 4900 : 0;
  const total = subtotal + deliveryFee;

  return (
    <div className="cart-page">
      <Navbar />

      <main className="cart-container">
        <header className="cart-heading">
          <span>YOUR ORDER</span>
          <h1>Shopping Cart.</h1>
          <p>
            {itemCount}{" "}
            {itemCount === 1 ? "item" : "items"} in your cart
          </p>
        </header>

        {items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={48} />
            </div>

            <h2>Your cart is empty</h2>

            <p>
              Something delicious is waiting for you.
              Explore our menu and find your favorite pizza.
            </p>

            <Link to="/#menu" className="cart-primary-button">
              Explore Our Menu
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="cart-grid">
            <section
              className="cart-items"
              aria-label="Cart items"
            >
              {items.map((item) => (
                <article className="cart-item" key={item.id}>
                  <img
                    className="cart-item-image"
                    src={item.image}
                    alt={
                      item.type === "custom"
                        ? "Custom pizza serving suggestion"
                        : item.name
                    }
                    width={140}
                    height={140}
                  />

                  <div className="cart-item-content">
                    <span className="cart-item-type">
                      {item.type === "custom"
                        ? "CUSTOM PIZZA"
                        : "MENU PIZZA"}
                    </span>

                    <h2>{item.name}</h2>

                    {item.type === "custom" && (
                      <p className="cart-item-ingredients">
                        {[
                          item.selection.base?.name,
                          item.selection.sauce?.name,
                          item.selection.cheese?.name,
                          ...item.selection.vegetables.map(
                            (ingredient) => ingredient.name
                          ),
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}

                    <span className="cart-unit-price">
                      {formatPrice(item.unitPrice)} each
                    </span>

                    <div className="cart-quantity">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity - 1
                          )
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus size={16} />
                      </button>

                      <span aria-live="polite">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={item.quantity >= 10}
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity + 1
                          )
                        }
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-end">
                    <button
                      type="button"
                      className="cart-remove"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      title="Remove item"
                    >
                      <Trash2 size={19} />
                    </button>

                    <strong>
                      {formatPrice(
                        item.unitPrice * item.quantity
                      )}
                    </strong>
                  </div>
                </article>
              ))}

              <Link to="/#menu" className="cart-continue">
                <ArrowLeft size={18} />
                Continue Shopping
              </Link>
            </section>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="cart-summary-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div className="cart-summary-row">
                <span>Delivery Fee</span>
                <strong>{formatPrice(deliveryFee)}</strong>
              </div>

              <div
                className="cart-summary-total"
                aria-live="polite"
              >
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <Link
                to="/checkout"
                className="cart-primary-button"
              >
                Proceed to Checkout
                <ArrowRight size={18} />
              </Link>

              <p className="cart-summary-note">
                Review your delivery details before payment.
              </p>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}