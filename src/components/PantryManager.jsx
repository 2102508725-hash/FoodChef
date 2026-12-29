import { useState } from "react";
import { Plus, Trash2, Sparkles, Refrigerator } from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const CATEGORIES = ["Produce", "Dairy & Eggs", "Grains", "Proteins", "Spices", "Pantry"];

export default function PantryManager({ items, loading, onRefresh, onCookWithPantry, onOpenAuth, onToast }) {
  const { user } = useAuth();
  const [ingredientName, setIngredientName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("pcs");
  const [category, setCategory] = useState("Produce");
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <section className="panel-card empty-auth-card">
        <Refrigerator size={42} />
        <h2>Your Smart Kitchen Pantry</h2>
        <p>Sign in to save what&apos;s in your fridge and pantry, track quantities, and auto-generate shopping lists.</p>
        <button type="button" className="primary-button" onClick={onOpenAuth}>
          Sign In to Manage Pantry
        </button>
      </section>
    );
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!ingredientName.trim()) return;
    setSubmitting(true);
    try {
      await api.addPantryItem({ ingredientName, quantity, unit, category });
      setIngredientName("");
      onToast?.("Added to your pantry!");
      onRefresh?.();
    } catch (err) {
      onToast?.(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deletePantryItem(id);
      onToast?.("Removed from pantry");
      onRefresh?.();
    } catch (err) {
      onToast?.(err.message, "error");
    }
  }

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const list = items.filter((i) => i.category === cat);
    if (list.length > 0) acc[cat] = list;
    return acc;
  }, {});

  return (
    <section className="pantry-section">
      <div className="section-top-bar">
        <div>
          <h2>My Kitchen Pantry ({items.length})</h2>
          <p className="muted-text">Keep your ingredients updated for instant 1-click recipe matching.</p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            className="primary-button"
            onClick={() => onCookWithPantry(items.map((i) => i.ingredientName))}
          >
            <Sparkles size={16} />
            <span>Cook With My Pantry</span>
          </button>
        )}
      </div>

      <form className="panel-card pantry-form" onSubmit={handleAdd}>
        <input
          type="text"
          required
          value={ingredientName}
          onChange={(e) => setIngredientName(e.target.value)}
          placeholder="Ingredient (e.g. tomato, garlic, chicken)"
        />
        <input
          type="text"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Qty"
          className="qty-input"
        />
        <input
          type="text"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          placeholder="Unit"
          className="qty-input"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button type="submit" className="primary-button" disabled={submitting}>
          <Plus size={16} /> Add Item
        </button>
      </form>

      {loading ? (
        <div className="loading-state">Loading your pantry...</div>
      ) : items.length === 0 ? (
        <div className="panel-card empty-state">
          <p>Your pantry is empty. Add ingredients above to unlock smart matching!</p>
        </div>
      ) : (
        <div className="pantry-groups">
          {Object.entries(grouped).map(([cat, list]) => (
            <div key={cat} className="panel-card pantry-group-card">
              <h3>{cat}</h3>
              <ul className="pantry-list">
                {list.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.ingredientName}</strong>
                      <span className="pantry-qty">{item.quantity} {item.unit}</span>
                    </div>
                    <button
                      type="button"
                      className="icon-delete-btn"
                      aria-label={`Remove ${item.ingredientName}`}
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
