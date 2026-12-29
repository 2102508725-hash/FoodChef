import { useEffect, useState } from "react";
import { BarChart3, Flame, Heart, Refrigerator, Utensils } from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AnalyticsDashboard({ onSelectRecipe }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getAnalytics()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) return <div className="loading-state">Loading kitchen analytics...</div>;
  if (!data) return null;

  const { platform, user: userStats } = data;
  const maxCuisine = Math.max(1, ...platform.cuisineBreakdown.map((c) => c.count));

  return (
    <section className="analytics-section">
      <div className="section-top-bar">
        <div>
          <h2>Kitchen Analytics & Insights</h2>
          <p className="muted-text">Track your pantry readiness, cooking streaks, and FoodChef culinary catalog.</p>
        </div>
      </div>

      {userStats && (
        <div className="kpi-grid">
          <div className="kpi-card">
            <Refrigerator size={22} />
            <strong>{userStats.pantryCount}</strong>
            <span>Pantry Ingredients</span>
          </div>
          <div className="kpi-card highlight">
            <Utensils size={22} />
            <strong>{userStats.cookableNow}</strong>
            <span>100% Cookable Now</span>
          </div>
          <div className="kpi-card">
            <Flame size={22} />
            <strong>{userStats.cookedCount}</strong>
            <span>Meals Cooked</span>
          </div>
          <div className="kpi-card">
            <Heart size={22} />
            <strong>{userStats.favoritesCount}</strong>
            <span>Saved Recipes</span>
          </div>
        </div>
      )}

      <div className="analytics-grid">
        <div className="panel-card">
          <h3><BarChart3 size={18} /> Recipes by Cuisine ({platform.totalRecipes} total)</h3>
          <div className="bar-chart">
            {platform.cuisineBreakdown.map((row) => (
              <div key={row.cuisine} className="bar-row">
                <span className="bar-label">{row.cuisine}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.round((row.count / maxCuisine) * 100)}%` }}
                  />
                </div>
                <span className="bar-val">{row.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-card">
          <h3>{userStats ? "Recent Cooking History" : "Difficulty Distribution"}</h3>
          {userStats ? (
            userStats.recentHistory.length === 0 ? (
              <p className="muted-text">Click &ldquo;I Cooked This&rdquo; on any recipe to start tracking your cooking log!</p>
            ) : (
              <ul className="history-list">
                {userStats.recentHistory.map((h, i) => (
                  <li key={i} onClick={() => onSelectRecipe(h.recipeId)}>
                    <strong>{h.title}</strong>
                    <span className="muted-text">{h.cuisine} • {h.cookedAt.slice(0, 10)}</span>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="bar-chart">
              {platform.difficultyBreakdown.map((d) => (
                <div key={d.difficulty} className="bar-row">
                  <span className="bar-label">{d.difficulty}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.round((d.count / platform.totalRecipes) * 100)}%` }}
                    />
                  </div>
                  <span className="bar-val">{d.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
