import { Link, Outlet } from "react-router-dom";
import { Pizza, Flame, Clock, ChefHat } from "lucide-react";

import "./auth-layout.css";

export function AuthLayout() {
  return (
    <main className="auth-layout">
      <aside className="auth-brand-panel">
        <Link to="/" className="auth-logo">
          <Pizza size={36} aria-hidden="true" />
          <span>PizzaCraft.</span>
        </Link>

        <div className="auth-brand-content">
          <div className="auth-brand-tag">
            <Flame size={16} />
            Freshly made. Always.
          </div>

          <h1>
            Great pizza.
            <br />
            <span>Delivered fresh.</span>
          </h1>

          <p>
            Create your perfect pizza, choose your favorite
            ingredients, and enjoy every single slice.
          </p>

          <div className="auth-brand-features">
            <div>
              <ChefHat size={24} />
              <span>Fresh ingredients</span>
            </div>

            <div>
              <Pizza size={24} />
              <span>Build your own</span>
            </div>

            <div>
              <Clock size={24} />
              <span>Fast delivery</span>
            </div>
          </div>
        </div>

        <footer className="auth-brand-footer">
          © {new Date().getFullYear()} PizzaCraft.
          Made for pizza lovers.
        </footer>
      </aside>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <Outlet />
        </div>
      </section>
    </main>
  );
}