import { Pizza } from "lucide-react";
import "./footer.css";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Pizza size={28} aria-hidden="true" />
          <span>PizzaCraft</span>
        </div>

        <p>Great pizza. Delivered fresh.</p>

        <span className="footer-copyright">
          {"\u00A9"} {new Date().getFullYear()} PizzaCraft.
          All rights reserved.
        </span>
      </div>
    </footer>
  );
}