import { useEffect, useState } from "react";
import { X, Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";

const DIETARY_OPTIONS = ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "High-Protein"];

export default function ProfileModal({ onClose, onSelectRecipe, onToast }) {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [skillLevel, setSkillLevel] = useState(user?.skillLevel || "Beginner");
  const [dietaryPreferences, setDietaryPreferences] = useState(user?.dietaryPreferences || []);
  const [favorites, setFavorites] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .getFavorites()
      .then((res) => setFavorites(res.favorites || []))
      .catch(() => {});
  }, []);

  function toggleDietary(tag) {
    setDietaryPreferences((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, skillLevel, dietaryPreferences });
      onToast?.("Profile preferences saved!");
      onClose();
    } catch (err) {
      onToast?.(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card profile-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <h2>Chef Profile & Saved Recipes</h2>
        <p className="modal-subtitle">{user?.email} • Role: {user?.role}</p>

        <form onSubmit={handleSave} className="auth-form">
          <label>
            <span>Display Name</span>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <label>
            <span>Skill Level</span>
            <select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value)}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Pro">Pro</option>
            </select>
          </label>

          <div className="dietary-picker">
            <span>Dietary Preferences</span>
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

          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? "Saving..." : "Save Preferences"}
          </button>
        </form>

        <div className="saved-favs-section">
          <h3><Heart size={16} /> Saved Recipes ({favorites.length})</h3>
          {favorites.length === 0 ? (
            <p className="muted-text">You haven&apos;t saved any recipes yet.</p>
          ) : (
            <ul className="fav-mini-list">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  onClick={() => {
                    onClose();
                    onSelectRecipe(fav.id);
                  }}
                >
                  <strong>{fav.title}</strong>
                  <span>{fav.cuisine} • {fav.totalTimeMinutes} min</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
