import { useState } from "react";
import { X } from "lucide-react";
import { api } from "../services/api.js";

const DIETARY_OPTIONS = ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "High-Protein"];

export default function CreateRecipeModal({ onClose, onCreated, onToast }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cuisine, setCuisine] = useState("Homemade");
  const [category, setCategory] = useState("Dinner");
  const [difficulty, setDifficulty] = useState("Easy");
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(10);
  const [cookTimeMinutes, setCookTimeMinutes] = useState(15);
  const [servings, setServings] = useState(2);
  const [calories, setCalories] = useState(400);
  const [ingredientsText, setIngredientsText] = useState("");
  const [extrasText, setExtrasText] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [chefTip, setChefTip] = useState("");
  const [dietaryTags, setDietaryTags] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function toggleTag(tag) {
    setDietaryTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const ingredients = ingredientsText.split(",").map((s) => s.trim()).filter(Boolean);
    const extras = extrasText.split(",").map((s) => s.trim()).filter(Boolean);
    const steps = stepsText.split("\n").map((s) => s.trim()).filter(Boolean);

    if (ingredients.length === 0) {
      return setError("Please enter at least one core ingredient.");
    }
    if (steps.length === 0) {
      return setError("Please enter at least one cooking step.");
    }

    setSubmitting(true);
    try {
      const res = await api.createRecipe({
        title,
        description,
        cuisine,
        category,
        difficulty,
        prepTimeMinutes,
        cookTimeMinutes,
        servings,
        calories,
        dietaryTags,
        ingredients,
        extras,
        steps,
        chefTip,
      });
      onToast?.(`Published "${res.recipe.title}"!`);
      onCreated?.(res.recipe);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card create-modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <h2>Publish a New Recipe</h2>
        <p className="modal-subtitle">Share your signature dish with the FoodChef community.</p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-grid-2">
            <label>
              <span>Recipe Title</span>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Crispy Garlic Butter Potatoes"
              />
            </label>
            <label>
              <span>Cuisine</span>
              <input
                type="text"
                required
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                placeholder="e.g. Italian, Asian, Mexican"
              />
            </label>
          </div>

          <label>
            <span>Short Description</span>
            <textarea
              rows={2}
              required
              minLength={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the flavors, texture, and why it's great..."
            />
          </label>

          <div className="form-grid-4">
            <label>
              <span>Difficulty</span>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </label>
            <label>
              <span>Prep (min)</span>
              <input
                type="number"
                min={1}
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(Number(e.target.value))}
              />
            </label>
            <label>
              <span>Cook (min)</span>
              <input
                type="number"
                min={0}
                value={cookTimeMinutes}
                onChange={(e) => setCookTimeMinutes(Number(e.target.value))}
              />
            </label>
            <label>
              <span>Calories</span>
              <input
                type="number"
                min={50}
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Quick Meals">Quick Meals</option>
                <option value="Breakfast">Breakfast</option>
                <option value="Dinner">Dinner</option>
                <option value="Healthy">Healthy</option>
                <option value="Comfort Food">Comfort Food</option>
              </select>
            </label>
            <label>
              <span>Servings</span>
              <input
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
              />
            </label>
          </div>

          <label>
            <span>Core Ingredients (comma-separated)</span>
            <input
              type="text"
              required
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder="potato, garlic, butter, salt"
            />
          </label>

          <label>
            <span>Optional Extras (comma-separated)</span>
            <input
              type="text"
              value={extrasText}
              onChange={(e) => setExtrasText(e.target.value)}
              placeholder="rosemary, parmesan, chili flakes"
            />
          </label>

          <label>
            <span>Cooking Steps (one step per line)</span>
            <textarea
              rows={4}
              required
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={"Parboil cubed potatoes in salted water.\nCrisp in garlic butter until golden.\nGarnish with herbs and serve."}
            />
          </label>

          <label>
            <span>Chef&apos;s Tip (Optional)</span>
            <input
              type="text"
              value={chefTip}
              onChange={(e) => setChefTip(e.target.value)}
              placeholder="Shake the parboiled potatoes to rough up the edges for extra crispness."
            />
          </label>

          <div className="dietary-picker">
            <span>Dietary Tags</span>
            <div className="chip-group">
              {DIETARY_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`filter-chip ${dietaryTags.includes(tag) ? "is-selected" : ""}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="primary-button full-width" disabled={submitting}>
            {submitting ? "Publishing..." : "Publish Recipe"}
          </button>
        </form>
      </div>
    </div>
  );
}
