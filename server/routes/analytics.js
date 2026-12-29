import { Router } from "express";
import { optionalAuth } from "../middleware/auth.js";
import { formatRecipeRow, scoreRecipesByIngredients } from "../utils/recipeMatcher.js";

export function createAnalyticsRouter(db) {
  const router = Router();

  router.get("/dashboard", optionalAuth, (req, res) => {
    const totalRecipes = db.prepare("SELECT COUNT(*) AS count FROM recipes WHERE is_published = 1").get().count;
    const totalReviews = db.prepare("SELECT COUNT(*) AS count FROM reviews").get().count;
    const cuisineBreakdown = db
      .prepare(
        `SELECT cuisine, COUNT(*) AS count
         FROM recipes WHERE is_published = 1
         GROUP BY cuisine ORDER BY count DESC`
      )
      .all();

    const difficultyBreakdown = db
      .prepare(
        `SELECT difficulty, COUNT(*) AS count
         FROM recipes WHERE is_published = 1
         GROUP BY difficulty`
      )
      .all();

    let userStats = null;
    if (req.user) {
      const pantryItems = db
        .prepare("SELECT ingredient_name FROM pantry_items WHERE user_id = ?")
        .all(req.user.id)
        .map((p) => p.ingredient_name);

      const favoritesCount = db
        .prepare("SELECT COUNT(*) AS count FROM favorites WHERE user_id = ?")
        .get(req.user.id).count;

      const cookedCount = db
        .prepare("SELECT COUNT(*) AS count FROM cooking_history WHERE user_id = ?")
        .get(req.user.id).count;

      const mealPlansCount = db
        .prepare("SELECT COUNT(*) AS count FROM meal_plans WHERE user_id = ?")
        .get(req.user.id).count;

      const allRecipes = db.prepare("SELECT * FROM recipes WHERE is_published = 1").all().map(formatRecipeRow);
      const matched = pantryItems.length > 0 ? scoreRecipesByIngredients(allRecipes, pantryItems) : [];
      const cookableNow = matched.filter((r) => r.canCookNow).length;

      const recentHistory = db
        .prepare(
          `SELECT ch.cooked_at AS cookedAt, r.id AS recipeId, r.title, r.cuisine
           FROM cooking_history ch
           JOIN recipes r ON r.id = ch.recipe_id
           WHERE ch.user_id = ?
           ORDER BY ch.cooked_at DESC LIMIT 5`
        )
        .all(req.user.id);

      userStats = {
        pantryCount: pantryItems.length,
        favoritesCount,
        cookedCount,
        mealPlansCount,
        cookableNow,
        partiallyMatchable: matched.length,
        recentHistory,
      };
    }

    res.json({
      platform: {
        totalRecipes,
        totalReviews,
        cuisineBreakdown,
        difficultyBreakdown,
      },
      user: userStats,
    });
  });

  return router;
}
