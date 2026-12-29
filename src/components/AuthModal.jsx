import { useState } from "react";
import { X, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const DIETARY_OPTIONS = ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "High-Protein"];

export default function AuthModal({ onClose, onSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [dietaryPreferences, setDietaryPreferences] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function toggleDietary(tag) {
    setDietaryPreferences((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function fillDemo() {
    setMode("login");
    setEmail("demo@foodchef.app");
    setPassword("ChefDemo123!");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ name, email, password, skillLevel, dietaryPreferences });
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card auth-modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "is-active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === "register" ? "is-active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Create Account
          </button>
        </div>

        <h2>{mode === "login" ? "Welcome back, Chef" : "Join the FoodChef Kitchen"}</h2>
        <p className="modal-subtitle">
          {mode === "login"
            ? "Sign in to sync your pantry, meal plans, and favorite recipes."
            : "Save your pantry ingredients, get personalized picks, and share recipes."}
        </p>

        {mode === "login" && (
          <button type="button" className="demo-banner" onClick={fillDemo}>
            <Sparkles size={15} />
            <span>Quick-fill Demo Account (demo@foodchef.app)</span>
          </button>
        )}

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "register" && (
            <label>
              <span>Full Name</span>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aria Kitchen"
              />
            </label>
          )}

          <label>
            <span>Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chef@example.com"
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </label>

          {mode === "register" && (
            <>
              <label>
                <span>Cooking Skill Level</span>
                <select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value)}>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Pro">Pro</option>
                </select>
              </label>

              <div className="dietary-picker">
                <span>Dietary Preferences (Optional)</span>
                <div className="chip-group">
                  {DIETARY_OPTIONS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`filter-chip ${dietaryPreferences.includes(tag) ? "is-selected" : ""}`}
                      onClick={() => toggleDietary(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <button type="submit" className="primary-button full-width" disabled={submitting}>
            {submitting ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
