import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ShoppingCart, Trash2, CheckCircle2, Circle } from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MealPlanner({ onSelectRecipe, onOpenAuth, onToast }) {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPlans = useCallback(async () => {
    if (!user) return;
    try {
      const [planRes, shopRes] = await Promise.all([api.getMealPlans(), api.getShoppingList()]);
      setPlans(planRes.plans || []);
      setShoppingList(shopRes.items || []);
    } catch (err) {
      onToast?.(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [user, onToast]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([api.getMealPlans(), api.getShoppingList()])
      .then(([planRes, shopRes]) => {
        if (!active) return;
        setPlans(planRes.plans || []);
        setShoppingList(shopRes.items || []);
      })
      .catch((err) => {
        if (active) onToast?.(err.message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, onToast]);

  if (!user) {
    return (
      <section className="panel-card empty-auth-card">
        <CalendarDays size={42} />
        <h2>Weekly Meal Planner & Smart Grocery List</h2>
        <p>Sign in to schedule recipes for your week and automatically see which ingredients you still need to buy.</p>
        <button type="button" className="primary-button" onClick={onOpenAuth}>
          Sign In to Plan Meals
        </button>
      </section>
    );
  }

  async function handleRemovePlan(id) {
    try {
      await api.deleteMealPlan(id);
      onToast?.("Removed from meal plan");
      fetchPlans();
    } catch (err) {
      onToast?.(err.message, "error");
    }
  }

  const toBuyCount = shoppingList.filter((i) => !i.inPantry).length;

  return (
    <section className="planner-section">
      <div className="section-top-bar">
        <div>
          <h2>Meal Planner & Smart Shopping List</h2>
          <p className="muted-text">
            Schedule dishes from any recipe card—your shopping list automatically subtracts ingredients already in your pantry.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading your meal plan...</div>
      ) : (
        <div className="planner-grid">
          <div className="panel-card">
            <h3>Scheduled Meals ({plans.length})</h3>
            {plans.length === 0 ? (
              <p className="muted-text">
                No meals scheduled yet. Open any recipe and click &ldquo;Add to Plan&rdquo;!
              </p>
            ) : (
              <ul className="plan-list">
                {plans.map((p) => (
                  <li key={p.id} className="plan-item">
                    <div className="plan-info" onClick={() => onSelectRecipe(p.recipeId)}>
                      <span className="plan-date-badge">{p.plannedDate} • {p.mealType}</span>
                      <strong>{p.recipeTitle}</strong>
                      <span className="muted-text">{p.cuisine} • {p.totalTimeMinutes} min • {p.calories} kcal</span>
                    </div>
                    <button
                      type="button"
                      className="icon-delete-btn"
                      onClick={() => handleRemovePlan(p.id)}
                      aria-label="Remove meal"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="panel-card">
            <div className="shopping-header">
              <h3><ShoppingCart size={18} /> Smart Shopping List</h3>
              <span className="badge">{toBuyCount} to buy</span>
            </div>
            {shoppingList.length === 0 ? (
              <p className="muted-text">Add meals to your planner to generate a shopping list.</p>
            ) : (
              <ul className="shopping-list">
                {shoppingList.map((item) => (
                  <li key={item.ingredient} className={item.inPantry ? "in-pantry" : "to-buy"}>
                    <span className="shop-icon">
                      {item.inPantry ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                    </span>
                    <div>
                      <strong>{item.ingredient}</strong>
                      <span className="muted-text">
                        {item.inPantry ? "In your pantry" : `Needed for: ${item.usedIn.join(", ")}`}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
