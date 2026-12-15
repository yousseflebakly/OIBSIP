import { Pizza } from "lucide-react";
import type {
  CustomPizzaSelection,
} from "../../types/ingredient.types";
import { formatPrice } from "../../utils/formatPrice";

interface PizzaSummaryProps {
  selection: CustomPizzaSelection;
  total: number;
}

export function PizzaSummary({
  selection,
  total,
}: PizzaSummaryProps) {
  return (
    <aside className="builder-summary">
      <div className="summary-image">
        <img
          src="/images/pizzas/margherita.jpg"
          alt="Pizza serving suggestion"
          width={800}
          height={480}
        />
      </div>

      <div className="summary-content">
        <h2>
          <Pizza size={24} />
          Your Pizza
        </h2>

        <div className="summary-row">
          <span>Base</span>
          <strong>
            {selection.base?.name ?? "Not selected"}
          </strong>
        </div>

        <div className="summary-row">
          <span>Sauce</span>
          <strong>
            {selection.sauce?.name ?? "Not selected"}
          </strong>
        </div>

        <div className="summary-row">
          <span>Cheese</span>
          <strong>
            {selection.cheese?.name ?? "Not selected"}
          </strong>
        </div>

        <div className="summary-toppings">
          <span>Toppings</span>

          {selection.vegetables.length === 0 ? (
            <p>No toppings selected</p>
          ) : (
            selection.vegetables.map((item) => (
              <div className="summary-row" key={item._id}>
                <strong>{item.name}</strong>
                <span>{formatPrice(item.price)}</span>
              </div>
            ))
          )}
        </div>

        <div className="summary-total" aria-live="polite">
          <span>Total Price</span>
          <strong>{formatPrice(total)}</strong>
        </div>
      </div>
    </aside>
  );
}