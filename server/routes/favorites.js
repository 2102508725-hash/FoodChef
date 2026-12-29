import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { formatRecipeRow } from "../utils/recipeMatcher.js";

export function createFavoritesRouter(db) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", (req, res) => {
    const rows = db
      .prepare(
        `SELECT r.*, u.name AS author_name,
          COALESCE((SELECT AVG(rv.rating) FROM reviews rv WHERE rv.recipe_id = r.id), 0) AS avg_rating,
          (SELECT COUNT(*) FROM reviews rv WHERE rv.recipe_id = r.id) AS review_count,
          1 AS is_favorited
         FROM favorites f
         JOIN recipes r ON r.id = f.recipe_id
         LEFT JOIN users u ON u.id = r.author_id
         WHERE f.user_id = ?
         ORDER BY f.created_at DESC`
      )
      .all(req.user.id);

    res.json({ favorites: rows.map(formatRecipeRow) });
  });

  router.post("/:recipeId", (req, res) => {
    const recipeId = Number(req.params.recipeId);
    const recipe = db.prepare("SELECT id FROM recipes WHERE id = ?").get(recipeId);
    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    const exists = db
      .prepare("SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?")
      .get(req.user.id, recipeId);

    if (exists) {
      db.prepare("DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?").run(req.user.id, recipeId);
      return res.json({ favorited: false });
    }

    db.prepare("INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)").run(req.user.id, recipeId);
    return res.status(201).json({ favorited: true });
  });

  return router;
}
