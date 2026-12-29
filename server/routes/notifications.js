import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

export function createNotificationsRouter(db) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", (req, res) => {
    const notifications = db
      .prepare(
        `SELECT id, title, message, type, is_read AS isRead, created_at AS createdAt
         FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 25`
      )
      .all(req.user.id)
      .map((n) => ({ ...n, isRead: Boolean(n.isRead) }));

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ notifications, unreadCount });
  });

  router.patch("/:id/read", (req, res) => {
    const id = Number(req.params.id);
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?").run(id, req.user.id);
    res.json({ message: "Marked as read" });
  });

  router.post("/read-all", (req, res) => {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?").run(req.user.id);
    res.json({ message: "All notifications marked as read" });
  });

  return router;
}
