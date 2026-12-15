import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Pizza,
  LogOut,
  UserRound,
  ShoppingCart,
  ClipboardList,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";

import "./navbar.css";

export function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link
          to="/"
          className="navbar-logo"
          aria-label="PizzaCraft home"
        >
          <span className="navbar-logo-icon">
            <Pizza size={25} aria-hidden="true" />
          </span>

          Pizza<span>Craft</span>
        </Link>

        <nav
          className="navbar-links"
          aria-label="Main navigation"
        >
          <NavLink to="/" end>
            Home
          </NavLink>

          <Link to="/#menu">
            Our Menu
          </Link>

          <NavLink
            to="/build-pizza"
            className="navbar-builder-link"
          >
            Build Your Pizza
          </NavLink>
        </nav>

        <div className="navbar-actions">
          <div className="navbar-user">
            <UserRound size={19} aria-hidden="true" />
            <span>{user?.name}</span>
          </div>

          <NavLink
            to="/orders"
            className="navbar-orders"
            aria-label="My Orders"
            title="My Orders"
          >
            <ClipboardList
              size={23}
              aria-hidden="true"
            />

            <span>My Orders</span>
          </NavLink>

          <NavLink
            to="/cart"
            className="navbar-cart"
            aria-label={`Shopping cart, ${itemCount} items`}
            title="Shopping Cart"
          >
            <ShoppingCart
              size={23}
              aria-hidden="true"
            />

            {itemCount > 0 && (
              <span
                className="navbar-cart-count"
                aria-hidden="true"
              >
                {itemCount}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            className="navbar-logout"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}