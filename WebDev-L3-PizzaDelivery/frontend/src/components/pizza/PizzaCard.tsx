import { Flame, Leaf, ShoppingCart } from "lucide-react";
import type { Pizza } from "../../types/pizza.types";
import { formatPrice } from "../../utils/formatPrice";
import "./pizza-card.css";
import { useCart } from "../../hooks/useCart";
interface PizzaCardProps {
  pizza: Pizza;
}

export function PizzaCard({ pizza }: PizzaCardProps) {
  const { addPizza } = useCart();
  return (
    <article className="pizza-card">
      <div className="pizza-card-image">
        <img
          src={pizza.image}
          alt={pizza.name}
          loading="lazy"
          width={800}
          height={480}
        />

        {pizza.isFeatured && (
          <span className="pizza-featured">
            <Flame size={14} />
            Popular
          </span>
        )}
      </div>

      <div className="pizza-card-content">
        <span className="pizza-category">
          {pizza.category === "vegetarian" && (
            <Leaf size={14} />
          )}
          {pizza.category}
        </span>

        <h3>{pizza.name}</h3>

        <p>{pizza.description}</p>

        <div className="pizza-card-footer">
          <strong>{formatPrice(pizza.price)}</strong>
          <button
  type="button"
  className="pizza-add-button"
  onClick={() => addPizza(pizza)}
  aria-label={`Add ${pizza.name} to cart`}
>
  <ShoppingCart size={18} />
  Add to Cart
</button>
        </div>
      </div>
    </article>
  );
}