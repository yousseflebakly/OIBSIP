import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  AlertCircle,
  ShoppingCart,
} from "lucide-react";

import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { IngredientCard } from "../components/builder/IngredientCard";
import { PizzaSummary } from "../components/builder/PizzaSummary";

import { useIngredients } from "../hooks/useIngredients";
import { useCart } from "../hooks/useCart";

import type {
  Ingredient,
  CustomPizzaSelection,
} from "../types/ingredient.types";

import "./builder.css";

const steps = [
  "Base",
  "Sauce",
  "Cheese",
  "Toppings",
  "Review",
];

const titles = [
  "Choose your base",
  "Choose your sauce",
  "Choose your cheese",
  "Choose your toppings",
  "Review your pizza",
];

const descriptions = [
  "Every great pizza starts with the perfect crust.",
  "Give your pizza its signature flavor.",
  "Make it deliciously cheesy.",
  "Add as many vegetables as you like.",
  "Make sure everything is just the way you like it.",
];

export function PizzaBuilderPage() {
  const {
    bases,
    sauces,
    cheeses,
    vegetables,
    isLoading,
    error,
    retry,
  } = useIngredients();

  const { addCustomPizza } = useCart();

  const [step, setStep] = useState(0);

  const [selection, setSelection] =
    useState<CustomPizzaSelection>({
      base: null,
      sauce: null,
      cheese: null,
      vegetables: [],
    });

  const options = [
    bases,
    sauces,
    cheeses,
    vegetables,
  ][step] ?? [];

  const total =
    (selection.base?.price ?? 0) +
    (selection.sauce?.price ?? 0) +
    (selection.cheese?.price ?? 0) +
    selection.vegetables.reduce(
      (sum, item) => sum + item.price,
      0
    );

  const selectIngredient = (ingredient: Ingredient) => {
    setSelection((previous) => {
      switch (ingredient.type) {
        case "base":
          return {
            ...previous,
            base: ingredient,
          };

        case "sauce":
          return {
            ...previous,
            sauce: ingredient,
          };

        case "cheese":
          return {
            ...previous,
            cheese: ingredient,
          };

        case "vegetable":
          return {
            ...previous,
            vegetables: previous.vegetables.some(
              (item) => item._id === ingredient._id
            )
              ? previous.vegetables.filter(
                  (item) => item._id !== ingredient._id
                )
              : [...previous.vegetables, ingredient],
          };
      }
    });
  };

  const isSelected = (ingredient: Ingredient) => {
    if (ingredient.type === "vegetable") {
      return selection.vegetables.some(
        (item) => item._id === ingredient._id
      );
    }

    return (
      selection[ingredient.type]?._id === ingredient._id
    );
  };

  const canContinue =
    step === 0
      ? Boolean(selection.base)
      : step === 1
        ? Boolean(selection.sauce)
        : step === 2
          ? Boolean(selection.cheese)
          : true;

  return (
    <div className="builder-page">
      <Navbar />

      <main className="builder-container">
        <header className="builder-heading">
          <span>MADE YOUR WAY</span>

          <h1>Build Your Own Pizza.</h1>

          <p>Your pizza. Your ingredients. Your rules.</p>
        </header>

        {isLoading ? (
          <div className="builder-state" role="status">
            <LoaderCircle size={36} />
            <p>Loading fresh ingredients...</p>
          </div>
        ) : error ? (
          <div className="builder-state" role="alert">
            <AlertCircle size={36} />
            <p>{error}</p>

            <button
              type="button"
              className="builder-next"
              onClick={retry}
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="builder-grid">
            <div className="builder-main">
              <div
                className="builder-stepper"
                aria-label="Pizza builder progress"
              >
                {steps.map((label, index) => (
                  <button
                    key={label}
                    type="button"
                    disabled={index > step}
                    aria-current={
                      index === step ? "step" : undefined
                    }
                    className={`builder-step ${
                      index === step ? "active" : ""
                    } ${
                      index < step ? "completed" : ""
                    }`}
                    onClick={() => setStep(index)}
                  >
                    <span>
                      {index < step ? (
                        <Check size={16} />
                      ) : (
                        index + 1
                      )}
                    </span>

                    {label}
                  </button>
                ))}
              </div>

              <section className="builder-panel">
                <span className="builder-step-label">
                  STEP {step + 1} OF {steps.length}
                </span>

                <h2>{titles[step]}</h2>

                <p>{descriptions[step]}</p>

                {step < 4 ? (
                  <div className="ingredient-list">
                    {options.length === 0 && (
                      <p>
                        No ingredients currently available.
                      </p>
                    )}

                    {options.map((ingredient) => (
                      <IngredientCard
                        key={ingredient._id}
                        ingredient={ingredient}
                        selected={isSelected(ingredient)}
                        onSelect={() =>
                          selectIngredient(ingredient)
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <div className="builder-complete">
                    <Check size={36} />

                    <h3>Your pizza is ready!</h3>

                    <p>
                      Review your selected ingredients
                      and total price.
                    </p>
                  </div>
                )}

                <div className="builder-navigation">
                  <button
                    type="button"
                    className="builder-back"
                    disabled={step === 0}
                    onClick={() =>
                      setStep((previous) => previous - 1)
                    }
                  >
                    <ArrowLeft size={18} />
                    Back
                  </button>

                  {step < 4 ? (
                    <button
                      type="button"
                      className="builder-next"
                      disabled={!canContinue}
                      onClick={() =>
                        setStep((previous) => previous + 1)
                      }
                    >
                      Next Step
                      <ArrowRight size={18} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="builder-next"
                      disabled={
                        !selection.base ||
                        !selection.sauce ||
                        !selection.cheese
                      }
                      onClick={() =>
                        addCustomPizza(selection)
                      }
                    >
                      <ShoppingCart size={18} />
                      Add to Cart
                    </button>
                  )}
                </div>
              </section>
            </div>

            <PizzaSummary
              selection={selection}
              total={total}
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}