/**
 * Normalizes an ingredient string (lowercase, trimmed, singularized basic plurals).
 * @param {string} value
 * @returns {string}
 */
export function normalizeIngredient(value) {
  const cleaned = String(value || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
  if (cleaned.endsWith("ies") && cleaned.length > 4) {
    return cleaned.slice(0, -3) + "y";
  }
  if (cleaned.endsWith("es") && !cleaned.endsWith("cheese") && !cleaned.endsWith("noodles") && cleaned.length > 4) {
    return cleaned.slice(0, -2);
  }
  if (
    cleaned.endsWith("s") &&
    !cleaned.endsWith("ss") &&
    !cleaned.endsWith("chickpeas") &&
    !cleaned.endsWith("oats") &&
    !cleaned.endsWith("noodles") &&
    !cleaned.endsWith("beans") &&
    cleaned.length > 3
  ) {
    return cleaned.slice(0, -1);
  }
  return cleaned;
}

function safeJsonParse(str, fallback = []) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

/**
 * Formats a raw SQLite recipe row into a clean API object.
 */
export function formatRecipeRow(row) {
  if (!row) return null;
  const prep = Number(row.prep_time_minutes || 0);
  const cook = Number(row.cook_time_minutes || 0);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    cuisine: row.cuisine,
    category: row.category,
    prepTimeMinutes: prep,
    cookTimeMinutes: cook,
    totalTimeMinutes: prep + cook,
    servings: row.servings,
    difficulty: row.difficulty,
    calories: row.calories,
    dietaryTags: safeJsonParse(row.dietary_tags, []),
    ingredients: safeJsonParse(row.ingredients, []),
    extras: safeJsonParse(row.extras, []),
    steps: safeJsonParse(row.steps, []),
    chefTip: row.chef_tip,
    coverGradient: row.cover_gradient,
    authorId: row.author_id,
    authorName: row.author_name || "FoodChef Kitchen",
    avgRating: row.avg_rating ? Number(Number(row.avg_rating).toFixed(1)) : 0,
    reviewCount: Number(row.review_count || 0),
    isFavorited: Boolean(row.is_favorited),
    createdAt: row.created_at,
  };
}

/**
 * Checks whether a pantry ingredient matches a recipe ingredient (exact or substring token match).
 */
function ingredientMatches(userSet, recipeItem) {
  const norm = normalizeIngredient(recipeItem);
  if (userSet.has(norm)) return true;
  for (const userItem of userSet) {
    if (userItem.includes(norm) || norm.includes(userItem)) {
      return true;
    }
  }
  return false;
}

/**
 * Scores and ranks recipes against a list of user ingredients and optional dietary preferences.
 * @param {Array} recipes Formatted recipe objects
 * @param {string[]} rawIngredients User's ingredients
 * @param {string[]} [dietaryPrefs] User's dietary preferences
 */
export function scoreRecipesByIngredients(recipes, rawIngredients, dietaryPrefs = []) {
  const userSet = new Set(rawIngredients.map(normalizeIngredient).filter(Boolean));
  const prefSet = new Set(dietaryPrefs.map((d) => d.toLowerCase()));

  return recipes
    .map((recipe) => {
      const matchedIngredients = recipe.ingredients.filter((item) => ingredientMatches(userSet, item));
      const missingIngredients = recipe.ingredients.filter((item) => !ingredientMatches(userSet, item));
      const matchedExtras = recipe.extras.filter((item) => ingredientMatches(userSet, item));

      const requiredCount = recipe.ingredients.length || 1;
      const baseRatio = matchedIngredients.length / requiredCount;
      const extraBonus = recipe.extras.length > 0 ? (matchedExtras.length / recipe.extras.length) * 0.12 : 0;
      const matchPercentage = Math.min(100, Math.round((baseRatio + extraBonus) * 100));

      const dietaryMatches = recipe.dietaryTags.filter((tag) => prefSet.has(tag.toLowerCase())).length;

      return {
        ...recipe,
        matchedIngredients,
        missingIngredients,
        matchedExtras,
        matchPercentage,
        canCookNow: missingIngredients.length === 0 && matchedIngredients.length > 0,
        _rankScore: baseRatio * 100 + extraBonus * 100 + dietaryMatches * 8 + (recipe.avgRating || 0) * 2,
      };
    })
    .filter((r) => r.matchedIngredients.length > 0)
    .sort((a, b) => b._rankScore - a._rankScore || a.totalTimeMinutes - b.totalTimeMinutes)
    .map(({ _rankScore, ...rest }) => rest);
}
