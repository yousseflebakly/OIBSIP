import { ArrowRight, Flame, Clock, ChefHat } from "lucide-react";
import "./hero.css";
import { Link } from "react-router-dom";
export function HeroSection() {
  return (
    <section className="pizza-hero">
      <div className="hero-content">
        <div className="hero-tag">
          <Flame size={16} />
          Freshly baked. Always delicious.
        </div>

        <h1>
          Life tastes better
          <span> with pizza.</span>
        </h1>

        <p>
          Handcrafted pizzas, fresh ingredients, and unforgettable
          flavors. Your next favorite slice is just a few clicks away.
        </p>

        <div className="hero-actions">
  <a href="#menu" className="hero-button">
    Explore Our Menu
    <ArrowRight size={20} />
  </a>

  <Link to="/build-pizza" className="hero-builder-button">
    Build Your Pizza
  </Link>
</div>

        <div className="hero-features">
          <span>
            <ChefHat size={20} />
            Fresh Ingredients
          </span>

          <span>
            <Clock size={20} />
            Fast Delivery
          </span>
        </div>
      </div>

      <div className="hero-image">
        <img
          src="/images/pizzas/pepperoni.jpg"
          alt="Freshly baked pepperoni pizza with melted mozzarella"
          fetchPriority="high"
          width={800}
          height={480}
        />
      </div>
    </section>
  );
}