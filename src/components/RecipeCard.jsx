import { Clock, Flame, Heart, Star, CheckCircle2, AlertCircle } from "lucide-react";

export default function RecipeCard({ recipe, onSelect, onToggleFavorite }) {
  return (
    <article className="recipe-card" onClick={() => onSelect(recipe.id)}>
      <div className="recipe-cover" style={{ background: recipe.coverGradient }}>
        <span className="cover-cuisine">{recipe.cuisine}</span>

        {typeof recipe.matchPercentage === "number" && (
          <span className={`match-badge ${recipe.canCookNow ? "is-ready" : ""}`}>
            {recipe.canCookNow ? (
              <>
                <CheckCircle2 size={14} /> Ready to Cook (100%)
              </>
            ) : (
              `${recipe.matchPercentage}% Match`
            )}
          </span>
        )}

        <button
          type="button"
          className={`fav-btn ${recipe.isFavorited ? "is-favorited" : ""}`}
          aria-label={recipe.isFavorited ? "Remove from favorites" : "Save to favorites"}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(recipe.id);
          }}
        >
          <Heart size={18} fill={recipe.isFavorited ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="recipe-body">
        <div className="recipe-title-row">
          <h3>{recipe.title}</h3>
          {recipe.avgRating > 0 && (
            <span className="rating-pill">
              <Star size={13} fill="currentColor" />
              {recipe.avgRating} ({recipe.reviewCount})
            </span>
          )}
        </div>

        <p className="recipe-desc">{recipe.description}</p>

        <div className="recipe-meta">
          <span className="badge">
            <Clock size={13} /> {recipe.totalTimeMinutes} min
          </span>
          <span className="badge">{recipe.difficulty}</span>
          <span className="badge">
            <Flame size={13} /> {recipe.calories} kcal
          </span>
        </div>

        {recipe.dietaryTags?.length > 0 && (
          <div className="tag-row">
            {recipe.dietaryTags.slice(0, 3).map((tag) => (
              <span key={tag} className="diet-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        {Array.isArray(recipe.missingIngredients) && recipe.missingIngredients.length > 0 && (
          <div className="missing-box">
            <AlertCircle size={14} />
            <span>Missing: {recipe.missingIngredients.join(", ")}</span>
          </div>
        )}

        <div className="card-footer">
          <span className="ingredients-preview">
            Uses: {recipe.ingredients.slice(0, 4).join(", ")}
            {recipe.ingredients.length > 4 ? ` +${recipe.ingredients.length - 4}` : ""}
          </span>
          <span className="view-link">View Recipe →</span>
        </div>
      </div>
    </article>
  );
}
