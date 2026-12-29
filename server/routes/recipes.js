import { Router } from "express";
import { z } from "zod";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { formatRecipeRow, scoreRecipesByIngredients } from "../utils/recipeMatcher.js";

const SURPRISE_TIPS = [
  "Chef says: add a tiny knob of cold butter off-heat for a glossy, restaurant-style finish.",
  "Chef says: cook aromatics on medium heat for sweeter depth instead of scorching them on high.",
  "Chef says: a pinch of flaky salt and cracked pepper right before serving wakes up every flavor.",
  "Chef says: save starchy pasta or noodle water—it turns simple pan drippings into a silky sauce.",
  "Chef says: finish rich dishes with a squeeze of lemon or lime to brighten the whole plate.",
];

const recipeBodySchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(500),
  cuisine: z.string().trim().min(2).max(40),
  category: z.string().trim().min(2).max(40).default("Homemade"),
  prepTimeMinutes: z.coerce.number().int().min(1).max(240).default(10),
  cookTimeMinutes: z.coerce.number().int().min(0).max(360).default(15),
  servings: z.coerce.number().int().min(1).max(24).default(2),
  difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Easy"),
  calories: z.coerce.number().int().min(50).max(3000).default(400),
  dietaryTags: z.array(z.string()).default([]),
  ingredients: z.array(z.string().trim().min(1)).min(1, "At least 1 ingredient is required"),
  extras: z.array(z.string().trim()).default([]),
  steps: z.array(z.string().trim().min(3)).min(1, "At least 1 cooking step is required"),
  chefTip: z.string().trim().max(300).optional().default(""),
});

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(600).default(""),
});

function baseRecipeQuery(userId) {
  return `
    SELECT
      r.*,
      u.name AS author_name,
      COALESCE((SELECT AVG(rv.rating) FROM reviews rv WHERE rv.recipe_id = r.id), 0) AS avg_rating,
      (SELECT COUNT(*) FROM reviews rv WHERE rv.recipe_id = r.id) AS review_count,
      ${userId ? `EXISTS(SELECT 1 FROM favorites f WHERE f.recipe_id = r.id AND f.user_id = ${Number(userId)})` : "0"} AS is_favorited
    FROM recipes r
    LEFT JOIN users u ON u.id = r.author_id
    WHERE r.is_published = 1
  `;
}

function slugify(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base}-${Date.now().toString(36)}`;
}

export function createRecipesRouter(db) {
  const router = Router();

  // List recipes with search, filters, and sorting
  router.get("/", optionalAuth, (req, res) => {
    const userId = req.user?.id || null;
    const { search = "", cuisine = "", difficulty = "", dietary = "", maxTime = "", sort = "rating" } = req.query;

    const rows = db.prepare(baseRecipeQuery(userId)).all().map(formatRecipeRow);

    const searchLower = String(search).trim().toLowerCase();
    const cuisineLower = String(cuisine).trim().toLowerCase();
    const difficultyLower = String(difficulty).trim().toLowerCase();
    const dietaryLower = String(dietary).trim().toLowerCase();
    const maxTimeNum = maxTime ? Number(maxTime) : null;

    let filtered = rows.filter((r) => {
      if (searchLower) {
        const hay = `${r.title} ${r.description} ${r.cuisine} ${r.ingredients.join(" ")} ${r.extras.join(" ")}`.toLowerCase();
        if (!hay.includes(searchLower)) return false;
      }
      if (cuisineLower && cuisineLower !== "all" && r.cuisine.toLowerCase() !== cuisineLower) {
        return false;
      }
      if (difficultyLower && difficultyLower !== "all" && r.difficulty.toLowerCase() !== difficultyLower) {
        return false;
      }
      if (dietaryLower && dietaryLower !== "all") {
        const hasTag = r.dietaryTags.some((t) => t.toLowerCase() === dietaryLower);
        if (!hasTag) return false;
      }
      if (maxTimeNum && !Number.isNaN(maxTimeNum) && r.totalTimeMinutes > maxTimeNum) {
        return false;
      }
      return true;
    });

    if (sort === "time") {
      filtered.sort((a, b) => a.totalTimeMinutes - b.totalTimeMinutes);
    } else if (sort === "newest") {
      filtered.sort((a, b) => b.id - a.id);
    } else {
      filtered.sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount);
    }

    const cuisines = [...new Set(rows.map((r) => r.cuisine))].sort();
    const dietaryOptions = [...new Set(rows.flatMap((r) => r.dietaryTags))].sort();

    res.json({
      recipes: filtered,
      total: filtered.length,
      facets: { cuisines, dietaryOptions },
    });
  });

  // Intelligent ingredient matching engine
  router.post("/match", optionalAuth, (req, res) => {
    const userId = req.user?.id || null;
    const rawIngredients = Array.isArray(req.body?.ingredients)
      ? req.body.ingredients
      : String(req.body?.ingredients || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    if (rawIngredients.length === 0) {
      return res.status(400).json({ error: "Please provide at least one ingredient" });
    }

    let dietaryPrefs = Array.isArray(req.body?.dietary) ? req.body.dietary : [];
    if (userId && dietaryPrefs.length === 0) {
      const user = db.prepare("SELECT dietary_preferences FROM users WHERE id = ?").get(userId);
      if (user) {
        dietaryPrefs = JSON.parse(user.dietary_preferences || "[]");
      }
    }

    const maxTime = req.body?.maxTime ? Number(req.body.maxTime) : null;
    const difficulty = req.body?.difficulty ? String(req.body.difficulty).toLowerCase() : null;

    const allRecipes = db.prepare(baseRecipeQuery(userId)).all().map(formatRecipeRow);
    let matched = scoreRecipesByIngredients(allRecipes, rawIngredients, dietaryPrefs);

    if (maxTime && !Number.isNaN(maxTime)) {
      matched = matched.filter((r) => r.totalTimeMinutes <= maxTime);
    }
    if (difficulty && difficulty !== "all") {
      matched = matched.filter((r) => r.difficulty.toLowerCase() === difficulty);
    }

    res.json({
      ingredients: rawIngredients,
      count: matched.length,
      recipes: matched,
    });
  });

  // Smart Surprise Me picker
  router.post("/surprise", optionalAuth, (req, res) => {
    const userId = req.user?.id || null;
    const rawIngredients = Array.isArray(req.body?.ingredients)
      ? req.body.ingredients
      : String(req.body?.ingredients || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const allRecipes = db.prepare(baseRecipeQuery(userId)).all().map(formatRecipeRow);
    const pool =
      rawIngredients.length > 0 ? scoreRecipesByIngredients(allRecipes, rawIngredients) : allRecipes;

    const tip = SURPRISE_TIPS[Math.floor(Math.random() * SURPRISE_TIPS.length)];

    if (pool.length === 0) {
      return res.json({
        recipe: null,
        chefTip: "Chef says: try adding staples like egg, rice, pasta, tomato, garlic, or chickpeas.",
      });
    }

    // Bias toward top matches while keeping surprise variety
    const topPool = pool.slice(0, Math.min(5, pool.length));
    const pick = topPool[Math.floor(Math.random() * topPool.length)];
    return res.json({ recipe: pick, chefTip: pick.chefTip || tip });
  });

  // Personalized recommendations
  router.get("/recommendations", optionalAuth, (req, res) => {
    const userId = req.user?.id || null;
    const allRecipes = db.prepare(baseRecipeQuery(userId)).all().map(formatRecipeRow);

    if (!userId) {
      const top = [...allRecipes]
        .sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount)
        .slice(0, 4);
      return res.json({ recommendations: top, reason: "Top-rated community favorites" });
    }

    const pantry = db
      .prepare("SELECT ingredient_name FROM pantry_items WHERE user_id = ?")
      .all(userId)
      .map((p) => p.ingredient_name);
    const user = db.prepare("SELECT dietary_preferences FROM users WHERE id = ?").get(userId);
    const prefs = user ? JSON.parse(user.dietary_preferences || "[]") : [];

    if (pantry.length > 0) {
      const scored = scoreRecipesByIngredients(allRecipes, pantry, prefs).slice(0, 4);
      if (scored.length > 0) {
        return res.json({
          recommendations: scored,
          reason: "Matched to your saved pantry & dietary preferences",
        });
      }
    }

    const prefMatched = allRecipes
      .filter((r) => prefs.length === 0 || r.dietaryTags.some((t) => prefs.includes(t)))
      .slice(0, 4);

    return res.json({
      recommendations: prefMatched.length > 0 ? prefMatched : allRecipes.slice(0, 4),
      reason: prefs.length > 0 ? `Curated for ${prefs.join(", ")}` : "Chef's daily picks",
    });
  });

  // Single recipe detail + reviews
  router.get("/:id", optionalAuth, (req, res) => {
    const userId = req.user?.id || null;
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid recipe ID" });
    }

    const row = db.prepare(`${baseRecipeQuery(userId)} AND r.id = ?`).get(id);
    if (!row) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    const reviews = db
      .prepare(
        `SELECT rv.id, rv.rating, rv.comment, rv.created_at, u.id AS user_id, u.name AS user_name, u.avatar_color
         FROM reviews rv
         JOIN users u ON u.id = rv.user_id
         WHERE rv.recipe_id = ?
         ORDER BY rv.created_at DESC`
      )
      .all(id);

    return res.json({ recipe: formatRecipeRow(row), reviews });
  });

  // Create recipe
  router.post("/", requireAuth, (req, res, next) => {
    try {
      const data = recipeBodySchema.parse(req.body);
      const gradients = [
        "linear-gradient(135deg, #c6532e, #f2b63f)",
        "linear-gradient(135deg, #5e7c54, #f0b84b)",
        "linear-gradient(135deg, #8c2f24, #e46d38)",
        "linear-gradient(135deg, #4b2e22, #b6532f)",
      ];
      const coverGradient = gradients[Math.floor(Math.random() * gradients.length)];

      const result = db
        .prepare(
          `INSERT INTO recipes (
            slug, title, description, cuisine, category,
            prep_time_minutes, cook_time_minutes, servings, difficulty, calories,
            dietary_tags, ingredients, extras, steps, chef_tip, cover_gradient, author_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          slugify(data.title),
          data.title,
          data.description,
          data.cuisine,
          data.category,
          data.prepTimeMinutes,
          data.cookTimeMinutes,
          data.servings,
          data.difficulty,
          data.calories,
          JSON.stringify(data.dietaryTags),
          JSON.stringify(data.ingredients.map((i) => i.toLowerCase())),
          JSON.stringify(data.extras.map((i) => i.toLowerCase())),
          JSON.stringify(data.steps),
          data.chefTip,
          coverGradient,
          req.user.id
        );

      const created = db
        .prepare(`${baseRecipeQuery(req.user.id)} AND r.id = ?`)
        .get(Number(result.lastInsertRowid));

      return res.status(201).json({ recipe: formatRecipeRow(created) });
    } catch (err) {
      next(err);
    }
  });

  // Delete recipe (author or admin)
  router.delete("/:id", requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare("SELECT id, author_id FROM recipes WHERE id = ?").get(id);
    if (!existing) {
      return res.status(404).json({ error: "Recipe not found" });
    }
    if (existing.author_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized to delete this recipe" });
    }
    db.prepare("DELETE FROM recipes WHERE id = ?").run(id);
    return res.json({ message: "Recipe deleted" });
  });

  // Log cooking history
  router.post("/:id/cook", requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const recipe = db.prepare("SELECT id, title FROM recipes WHERE id = ?").get(id);
    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }
    db.prepare("INSERT INTO cooking_history (user_id, recipe_id) VALUES (?, ?)").run(req.user.id, id);
    return res.status(201).json({ message: `Logged "${recipe.title}" to your cooking history!` });
  });

  // Add or update review
  router.post("/:id/reviews", requireAuth, (req, res, next) => {
    try {
      const recipeId = Number(req.params.id);
      const recipe = db.prepare("SELECT id, title FROM recipes WHERE id = ?").get(recipeId);
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }
      const data = reviewSchema.parse(req.body);
      db.prepare(
        `INSERT INTO reviews (user_id, recipe_id, rating, comment)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, recipe_id) DO UPDATE SET rating = excluded.rating, comment = excluded.comment, created_at = datetime('now')`
      ).run(req.user.id, recipeId, data.rating, data.comment);

      const reviews = db
        .prepare(
          `SELECT rv.id, rv.rating, rv.comment, rv.created_at, u.id AS user_id, u.name AS user_name, u.avatar_color
           FROM reviews rv
           JOIN users u ON u.id = rv.user_id
           WHERE rv.recipe_id = ?
           ORDER BY rv.created_at DESC`
        )
        .all(recipeId);

      return res.status(201).json({ reviews });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
