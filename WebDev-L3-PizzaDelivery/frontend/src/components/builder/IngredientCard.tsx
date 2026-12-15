import { Check } from "lucide-react";
import type { Ingredient } from "../../types/ingredient.types";
import { formatPrice } from "../../utils/formatPrice";

interface IngredientCardProps {
  ingredient: Ingredient;
  selected: boolean;
  onSelect: () => void;
}

export function IngredientCard({
  ingredient,
  selected,
  onSelect,
}: IngredientCardProps) {
  return (
    <button
      type="button"
      className={`ingredient-card ${selected ? "selected" : ""}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="ingredient-check">
        {selected && <Check size={16} />}
      </span>

      <span className="ingredient-name">
        {ingredient.name}
      </span>

      <strong>{formatPrice(ingredient.price)}</strong>
    </button>
  );
}