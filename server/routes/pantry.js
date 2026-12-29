import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";

const pantryItemSchema = z.object({
  ingredientName: z.string().trim().min(1).max(60).toLowerCase(),
  quantity: z.string().trim().max(20).optional().default("1"),
  unit: z.string().trim().max(20).optional().default("unit"),
  category: z
    .enum(["Produce", "Dairy & Eggs", "Grains", "Proteins", "Spices", "Pantry"])
    .optional()
    .default("Pantry"),
});

export function createPantryRouter(db) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", (req, res) => {
    const items = db
      .prepare(
        `SELECT id, ingredient_name AS ingredientName, quantity, unit, category, updated_at AS updatedAt
         FROM pantry_items WHERE user_id = ? ORDER BY category, ingredient_name`
      )
      .all(req.user.id);
    res.json({ items });
  });

  router.post("/", (req, res, next) => {
    try {
      const data = pantryItemSchema.parse(req.body);
      db.prepare(
        `INSERT INTO pantry_items (user_id, ingredient_name, quantity, unit, category)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, ingredient_name) DO UPDATE SET
           quantity = excluded.quantity,
           unit = excluded.unit,
           category = excluded.category,
           updated_at = datetime('now')`
      ).run(req.user.id, data.ingredientName, data.quantity, data.unit, data.category);

      const item = db
        .prepare(
          `SELECT id, ingredient_name AS ingredientName, quantity, unit, category, updated_at AS updatedAt
           FROM pantry_items WHERE user_id = ? AND ingredient_name = ?`
        )
        .get(req.user.id, data.ingredientName);
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const result = db
      .prepare("DELETE FROM pantry_items WHERE id = ? AND user_id = ?")
      .run(id, req.user.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: "Pantry item not found" });
    }
    res.json({ message: "Removed from pantry" });
  });

  return router;
}
