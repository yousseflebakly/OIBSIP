
import { useEffect, useState } from "react";
import { Package, Pencil } from "lucide-react";
import { isAxiosError } from "axios";

import { adminApi } from "../../api/admin.api";

import type {
  AdminIngredient,
} from "../../types/admin.types";

interface Props {
  token: string;
}

export function AdminInventory({ token }: Props) {
  const [ingredients, setIngredients] =
    useState<AdminIngredient[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [editing, setEditing] =
    useState<AdminIngredient | null>(null);

  const [adjustment, setAdjustment] = useState("0");
  const [threshold, setThreshold] = useState("20");
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    adminApi.getInventory(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setIngredients(data);
          setError("");
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Unable to load inventory.");
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [token, refresh]);

  const startEditing = (ingredient: AdminIngredient) => {
    setEditing(ingredient);
    setAdjustment("0");
    setThreshold(String(ingredient.lowStockThreshold));
    setAvailable(ingredient.isAvailable);
    setError("");
    setMessage("");
  };

  const saveInventory = async () => {
    if (!editing || saving) return;

    const stockAdjustment = Number(adjustment);
    const lowStockThreshold = Number(threshold);

    if (
      !adjustment.trim() ||
      !threshold.trim() ||
      !Number.isSafeInteger(stockAdjustment) ||
      !Number.isSafeInteger(lowStockThreshold) ||
      lowStockThreshold < 0 ||
      lowStockThreshold > 1000000 ||
      Math.abs(stockAdjustment) > 1000000 ||
      editing.stock + stockAdjustment < 0 ||
      editing.stock + stockAdjustment > 1000000
    ) {
      setError("Please enter valid stock values.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updated = await adminApi.updateInventory(
        editing._id,
        {
          stockAdjustment,
          lowStockThreshold,
          isAvailable: available,
        },
        token
      );

      setIngredients((current) =>
        current.map((item) =>
          item._id === updated._id ? updated : item
        )
      );

      setEditing(null);
      setMessage("Inventory updated successfully.");
    } catch (err) {
      setError(
        isAxiosError(err)
          ? err.response?.data?.message ??
            "Unable to update inventory."
          : "Unable to update inventory."
      );
    } finally {
      setSaving(false);
    }
  };

  const filtered = ingredients.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "low" && item.isLowStock) ||
      item.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="admin-section">
      <div className="admin-section-heading">
        <div>
          <h2>Inventory Management</h2>
          <p>Manage stock, availability and alert thresholds.</p>
        </div>

        <button
          className="admin-btn admin-btn-outline"
          disabled={saving || loading}
          onClick={() => {
            setLoading(true);
            setRefresh((value) => value + 1);
          }}
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="admin-error">{error}</p>
      )}

      {message && (
        <p role="status" className="admin-success">{message}</p>
      )}

      {editing && (
        <form
          className="admin-panel admin-edit-form"
          onSubmit={(event) => {
            event.preventDefault();
            void saveInventory();
          }}
        >
          <h2>Edit {editing.name}</h2>

          <p className="admin-muted">
            Available stock: {editing.stock} units
          </p>

          <div className="admin-form-grid">
            <label>
              Stock adjustment
              <input
                type="number"
                step="1"
                required
                disabled={saving}
                value={adjustment}
                onChange={(event) =>
                  setAdjustment(event.target.value)
                }
              />
              <small>
                Positive to add, negative to remove.
              </small>
            </label>

            <label>
              Low stock threshold
              <input
                type="number"
                min="0"
                max="1000000"
                step="1"
                required
                disabled={saving}
                value={threshold}
                onChange={(event) =>
                  setThreshold(event.target.value)
                }
              />
            </label>
          </div>

          <p>
            Estimated new stock:{" "}
            <strong>
              {editing.stock + Number(adjustment)}
            </strong>
          </p>

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={available}
              disabled={saving}
              onChange={(event) =>
                setAvailable(event.target.checked)
              }
            />
            Available for ordering
          </label>

          <div className="admin-actions">
            <button
              type="submit"
              className="admin-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="admin-btn admin-btn-outline"
              disabled={saving}
              onClick={() => {
                setEditing(null);
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-toolbar">
        <input
          aria-label="Search ingredients"
          placeholder="Search ingredients..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          aria-label="Filter ingredients"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All Ingredients</option>
          <option value="base">Pizza Bases</option>
          <option value="sauce">Sauces</option>
          <option value="cheese">Cheese</option>
          <option value="vegetable">Vegetables</option>
          <option value="low">Low Stock</option>
        </select>
      </div>

      {loading ? (
        <p role="status">Loading inventory...</p>
      ) : (
        <div className="admin-inventory-grid">
          {filtered.map((ingredient) => (
            <article
              className="admin-inventory-card"
              key={ingredient._id}
            >
              <div className="admin-inventory-header">
                <div className="admin-stat-icon orange">
                  <Package size={22} aria-hidden="true" />
                </div>

                <span
                  className={`admin-status ${
                    ingredient.isLowStock
                      ? "low-stock"
                      : "delivered"
                  }`}
                >
                  {ingredient.isLowStock
                    ? "Low Stock"
                    : "In Stock"}
                </span>
              </div>

              <span className="admin-category">
                {ingredient.type}
              </span>

              <h3>{ingredient.name}</h3>

              <div className="admin-stock-values">
                <div>
                  <small>Available Stock</small>
                  <strong>{ingredient.stock}</strong>
                </div>

                <div>
                  <small>Alert Threshold</small>
                  <strong>
                    {ingredient.lowStockThreshold}
                  </strong>
                </div>
              </div>

              <p className="admin-muted">
                {ingredient.isAvailable
                  ? "Available for ordering"
                  : "Unavailable for ordering"}
              </p>

              <button
                className="admin-btn admin-btn-outline"
                disabled={saving}
                onClick={() => startEditing(ingredient)}
              >
                <Pencil size={16} aria-hidden="true" />
                Edit Inventory
              </button>
            </article>
          ))}

          {filtered.length === 0 && (
            <p className="admin-muted">
              No matching ingredients found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
