import { useState } from "react";
import { Search, LoaderCircle, AlertCircle, Pizza } from "lucide-react";
import { usePizzas } from "../../hooks/usePizzas";
import { PizzaCard } from "./PizzaCard";
import type { PizzaCategory } from "../../types/pizza.types";
import "./menu.css";

type CategoryFilter = "all" | PizzaCategory;

const categories: {
  label: string;
  value: CategoryFilter;
}[] = [
  { label: "All Pizzas", value: "all" },
  { label: "Classic", value: "classic" },
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Specialty", value: "specialty" },
];

export function MenuSection() {
  const { pizzas, isLoading, error, retry } = usePizzas();

  const [category, setCategory] =
    useState<CategoryFilter>("all");

  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();

  const filteredPizzas = pizzas.filter((pizza) => {
    const matchesCategory =
      category === "all" || pizza.category === category;

    const matchesSearch = [
      pizza.name,
      pizza.description,
      ...pizza.ingredients,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  return (
    <section id="menu" className="menu-section">
      <div className="menu-heading">
        <span className="menu-eyebrow">MADE WITH LOVE</span>
        <h2>Find your favorite slice.</h2>
        <p>
          Explore our handcrafted pizzas, made with fresh
          ingredients and baked to perfection.
        </p>
      </div>

      <div className="menu-toolbar">
        <div className="menu-filters" aria-label="Pizza categories">
          {categories.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`menu-filter ${
                category === item.value ? "active" : ""
              }`}
              aria-pressed={category === item.value}
              onClick={() => setCategory(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="menu-search">
          <Search size={19} aria-hidden="true" />

          <input
            type="search"
            placeholder="Search pizzas..."
            aria-label="Search pizzas"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="menu-state" role="status">
          <LoaderCircle className="menu-spinner" size={36} />
          <p>Loading our delicious pizzas...</p>
        </div>
      ) : error ? (
        <div className="menu-state" role="alert">
          <AlertCircle size={36} />
          <p>{error}</p>

          <button type="button" onClick={retry}>
            Try Again
          </button>
        </div>
      ) : (
        <>
          <p className="menu-count" aria-live="polite">
            {filteredPizzas.length} pizzas found
          </p>

          {filteredPizzas.length === 0 ? (
            <div className="menu-state">
              <Pizza size={44} />
              <h3>No pizzas found</h3>
              <p>Try a different search or category.</p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="pizza-grid">
              {filteredPizzas.map((pizza) => (
                <PizzaCard key={pizza._id} pizza={pizza} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}