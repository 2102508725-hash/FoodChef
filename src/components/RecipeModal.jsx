import { useEffect, useState } from "react";
import {
  X,
  Clock,
  Users,
  Flame,
  Heart,
  Star,
  ChefHat,
  Check,
  CalendarPlus,
  Timer,
  Play,
  RotateCcw,
} from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function RecipeModal({
  recipeId,
  onClose,
  onToggleFavorite,
  onOpenAuth,
  onToast,
  onChanged,
}) {
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [servingsMultiplier, setServingsMultiplier] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);

  // Built-in kitchen timer (seconds)
  const [timerSeconds, setTimerSeconds] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Quick meal plan form
  const [planDate, setPlanDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mealType, setMealType] = useState("Dinner");

  useEffect(() => {
    let active = true;
    api
      .getRecipeById(recipeId)
      .then((res) => {
        if (!active) return;
        setRecipe(res.recipe);
        setReviews(res.reviews || []);
        setTimerSeconds(Math.max(60, (res.recipe.cookTimeMinutes || 5) * 60));
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [recipeId]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onToast?.("Kitchen timer finished!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, onToast]);

  function toggleStep(idx) {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  async function handleCooked() {
    if (!user) return onOpenAuth();
    try {
      const res = await api.markCooked(recipe.id);
      onToast?.(res.message);
      onChanged?.();
    } catch (err) {
      onToast?.(err.message, "error");
    }
  }

  async function handleAddPlan(e) {
    e.preventDefault();
    if (!user) return onOpenAuth();
    try {
      await api.addMealPlan({ recipeId: recipe.id, plannedDate: planDate, mealType });
      onToast?.(`Added "${recipe.title}" to ${mealType} on ${planDate}`);
      onChanged?.();
    } catch (err) {
      onToast?.(err.message, "error");
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!user) return onOpenAuth();
    setSubmittingReview(true);
    try {
      const res = await api.addReview(recipe.id, { rating, comment });
      setReviews(res.reviews);
      setComment("");
      onToast?.("Review published!");
      onChanged?.();
    } catch (err) {
      onToast?.(err.message, "error");
    } finally {
      setSubmittingReview(false);
    }
  }

  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const secs = String(timerSeconds % 60).padStart(2, "0");

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card recipe-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        {loading && <div className="loading-state">Loading recipe details...</div>}
        {error && <div className="alert-error">{error}</div>}

        {!loading && recipe && (
          <>
            <div className="recipe-modal-hero" style={{ background: recipe.coverGradient }}>
              <span className="cover-cuisine">{recipe.cuisine} • {recipe.category}</span>
              <h2>{recipe.title}</h2>
              <p>{recipe.description}</p>
              <div className="hero-stats-bar">
                <span><Clock size={15} /> {recipe.totalTimeMinutes} min</span>
                <span><Users size={15} /> {recipe.servings * servingsMultiplier} servings</span>
                <span><Flame size={15} /> {recipe.calories} kcal</span>
                <span><ChefHat size={15} /> {recipe.difficulty}</span>
              </div>
            </div>

            <div className="recipe-modal-toolbar">
              <div className="servings-scaler">
                <span>Scale Servings:</span>
                {[0.5, 1, 2, 3].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`scale-btn ${servingsMultiplier === m ? "is-active" : ""}`}
                    onClick={() => setServingsMultiplier(m)}
                  >
                    {m}x
                  </button>
                ))}
              </div>

              <div className="toolbar-actions">
                <button
                  type="button"
                  className="btn-pill btn-outline"
                  onClick={() => onToggleFavorite(recipe.id, (fav) => setRecipe({ ...recipe, isFavorited: fav }))}
                >
                  <Heart size={16} fill={recipe.isFavorited ? "currentColor" : "none"} />
                  <span>{recipe.isFavorited ? "Saved" : "Save"}</span>
                </button>

                <button type="button" className="btn-pill btn-accent" onClick={handleCooked}>
                  <Check size={16} />
                  <span>I Cooked This</span>
                </button>
              </div>
            </div>

            {recipe.chefTip && (
              <div className="chef-tip-banner">
                <strong>Chef&apos;s Secret:</strong> {recipe.chefTip}
              </div>
            )}

            <div className="recipe-modal-grid">
              <div className="ingredients-col">
                <h3>Core Ingredients</h3>
                <ul className="clean-list">
                  {recipe.ingredients.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>

                {recipe.extras?.length > 0 && (
                  <>
                    <h3>Optional Flavor Boosters</h3>
                    <ul className="clean-list muted-list">
                      {recipe.extras.map((item) => (
                        <li key={item}>+ {item}</li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="kitchen-timer-box">
                  <div className="timer-title">
                    <Timer size={16} />
                    <strong>Cook Timer</strong>
                  </div>
                  <div className="timer-display">{mins}:{secs}</div>
                  <div className="timer-controls">
                    <button type="button" onClick={() => setTimerRunning((r) => !r)}>
                      <Play size={14} /> {timerRunning ? "Pause" : "Start"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSeconds(Math.max(60, (recipe.cookTimeMinutes || 5) * 60));
                      }}
                    >
                      <RotateCcw size={14} /> Reset
                    </button>
                  </div>
                </div>

                <form className="quick-plan-box" onSubmit={handleAddPlan}>
                  <h4><CalendarPlus size={15} /> Schedule in Meal Planner</h4>
                  <div className="quick-plan-row">
                    <input
                      type="date"
                      value={planDate}
                      onChange={(e) => setPlanDate(e.target.value)}
                      required
                    />
                    <select value={mealType} onChange={(e) => setMealType(e.target.value)}>
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Dinner">Dinner</option>
                      <option value="Snack">Snack</option>
                    </select>
                  </div>
                  <button type="submit" className="secondary-button full-width">
                    Add to Plan
                  </button>
                </form>
              </div>

              <div className="steps-col">
                <h3>Step-by-Step Instructions</h3>
                <ol className="interactive-steps">
                  {recipe.steps.map((step, idx) => {
                    const done = completedSteps.includes(idx);
                    return (
                      <li
                        key={idx}
                        className={done ? "is-done" : ""}
                        onClick={() => toggleStep(idx)}
                      >
                        <span className="step-num">{done ? "✓" : idx + 1}</span>
                        <span className="step-text">{step}</span>
                      </li>
                    );
                  })}
                </ol>

                <div className="reviews-section">
                  <h3>Community Reviews ({reviews.length})</h3>
                  <form className="review-form" onSubmit={handleReviewSubmit}>
                    <div className="star-picker">
                      <span>Your Rating:</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`star-btn ${n <= rating ? "is-lit" : ""}`}
                          onClick={() => setRating(n)}
                        >
                          <Star size={18} fill={n <= rating ? "currentColor" : "none"} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your tweaks or tasting notes..."
                    />
                    <button type="submit" className="primary-button" disabled={submittingReview}>
                      {submittingReview ? "Posting..." : "Post Review"}
                    </button>
                  </form>

                  <div className="reviews-list">
                    {reviews.length === 0 ? (
                      <p className="muted-text">No reviews yet. Be the first to rate this dish!</p>
                    ) : (
                      reviews.map((rv) => (
                        <div key={rv.id} className="review-item">
                          <div className="review-head">
                            <strong>{rv.user_name}</strong>
                            <span className="review-stars">{"★".repeat(rv.rating)}</span>
                          </div>
                          {rv.comment && <p>{rv.comment}</p>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
