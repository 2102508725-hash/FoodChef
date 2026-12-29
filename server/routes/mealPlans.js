import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { normalizeIngredient } from "../utils/recipeMatcher.js";

const mealPlanSchema = z.object({
  recipeId: z.coerce.number().int().positive(),
  plannedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  mealType: z.enum(["Breakfast", "Lunch", "Dinner", "Snack"]),
  notes: z.string().trim().max(200).optional().default(""),
});

export function createMealPlansRouter(db) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", (req, res) => {
    const plans = db
      .prepare(
        `SELECT mp.id, mp.recipe_id AS recipeId, mp.planned_date AS plannedDate, mp.meal_type AS mealType,
                mp.notes, r.title AS recipeTitle, r.cuisine, r.prep_time_minutes + r.cook_time_minutes AS totalTimeMinutes,
                r.calories, r.cover_gradient AS coverGradient
         FROM meal_plans mp
         JOIN recipes r ON r.id = mp.recipe_id
         WHERE mp.user_id = ?
         ORDER BY mp.planned_date ASC, CASE mp.meal_type
           WHEN 'Breakfast' THEN 1 WHEN 'Lunch' THEN 2 WHEN 'Dinner' THEN 3 ELSE 4 END`
      )
      .all(req.user.id);
    res.json({ plans });
  });

  router.get("/shopping-list", (req, res) => {
    const plans = db
      .prepare(
        `SELECT r.title, r.ingredients, r.extras
         FROM meal_plans mp
         JOIN recipes r ON r.id = mp.recipe_id
         WHERE mp.user_id = ?`
      )
      .all(req.user.id);

    const pantry = db
      .prepare("SELECT ingredient_name FROM pantry_items WHERE user_id = ?")
      .all(req.user.id)
      .map((p) => normalizeIngredient(p.ingredient_name));
    const pantrySet = new Set(pantry);

    const neededMap = new Map();
    for (const plan of plans) {
      const reqIngredients = JSON.parse(plan.ingredients || "[]");
      for (const ing of reqIngredients) {
        const norm = normalizeIngredient(ing);
        if (!neededMap.has(norm)) {
          neededMap.set(norm, {
            ingredient: ing,
            inPantry: pantrySet.has(norm),
            usedIn: [plan.title],
          });
        } else {
          const entry = neededMap.get(norm);
          if (!entry.usedIn.includes(plan.title)) {
            entry.usedIn.push(plan.title);
          }
        }
      }
    }

    const items = Array.from(neededMap.values()).sort((a, b) => Number(a.inPantry) - Number(b.inPantry));
    const toBuy = items.filter((i) => !i.inPantry);
    res.json({ items, toBuyCount: toBuy.length, totalCount: items.length });
  });

  router.post("/", (req, res, next) => {
    try {
      const data = mealPlanSchema.parse(req.body);
      const recipe = db.prepare("SELECT id, title FROM recipes WHERE id = ?").get(data.recipeId);
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }

      const result = db
        .prepare(
          `INSERT INTO meal_plans (user_id, recipe_id, planned_date, meal_type, notes)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(req.user.id, data.recipeId, data.plannedDate, data.mealType, data.notes);

      const created = db
        .prepare(
          `SELECT mp.id, mp.recipe_id AS recipeId, mp.planned_date AS plannedDate, mp.meal_type AS mealType,
                  mp.notes, r.title AS recipeTitle, r.cuisine, r.prep_time_minutes + r.cook_time_minutes AS totalTimeMinutes,
                  r.calories, r.cover_gradient AS coverGradient
           FROM meal_plans mp
           JOIN recipes r ON r.id = mp.recipe_id
           WHERE mp.id = ?`
        )
        .get(Number(result.lastInsertRowid));

      return res.status(201).json({ plan: created });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const result = db
      .prepare("DELETE FROM meal_plans WHERE id = ? AND user_id = ?")
      .run(id, req.user.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: "Meal plan entry not found" });
    }
    res.json({ message: "Removed from meal plan" });
  });

  return router;
}
