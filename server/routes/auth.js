import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAuth, signToken } from "../middleware/auth.js";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  dietaryPreferences: z.array(z.string()).optional().default([]),
  skillLevel: z.enum(["Beginner", "Intermediate", "Pro"]).optional().default("Beginner"),
});

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  dietaryPreferences: z.array(z.string()).optional(),
  skillLevel: z.enum(["Beginner", "Intermediate", "Pro"]).optional(),
});

function formatUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    dietaryPreferences: JSON.parse(row.dietary_preferences || "[]"),
    skillLevel: row.skill_level,
    avatarColor: row.avatar_color,
    createdAt: row.created_at,
  };
}

function setAuthCookie(res, token) {
  res.cookie("foodchef_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function createAuthRouter(db) {
  const router = Router();

  router.post("/register", (req, res, next) => {
    try {
      const data = registerSchema.parse(req.body);
      const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(data.email);
      if (existing) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }

      const colors = ["#c6532e", "#5e7c54", "#8c2f24", "#b6532f", "#792f3a"];
      const avatarColor = colors[Math.floor(Math.random() * colors.length)];
      const passwordHash = bcrypt.hashSync(data.password, 10);

      const result = db
        .prepare(
          `INSERT INTO users (name, email, password_hash, role, dietary_preferences, skill_level, avatar_color)
           VALUES (?, ?, ?, 'user', ?, ?, ?)`
        )
        .run(
          data.name,
          data.email,
          passwordHash,
          JSON.stringify(data.dietaryPreferences),
          data.skillLevel,
          avatarColor
        );

      const userId = Number(result.lastInsertRowid);
      const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      const user = formatUser(userRow);

      db.prepare(
        `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`
      ).run(
        userId,
        "Welcome to FoodChef!",
        `Hi ${data.name}, add your kitchen ingredients to discover personalized recipes.`,
        "success"
      );

      const token = signToken(user);
      setAuthCookie(res, token);
      return res.status(201).json({ user, token });
    } catch (err) {
      next(err);
    }
  });

  router.post("/login", (req, res, next) => {
    try {
      const data = loginSchema.parse(req.body);
      const userRow = db.prepare("SELECT * FROM users WHERE email = ?").get(data.email);
      if (!userRow || !bcrypt.compareSync(data.password, userRow.password_hash)) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const user = formatUser(userRow);
      const token = signToken(user);
      setAuthCookie(res, token);
      return res.json({ user, token });
    } catch (err) {
      next(err);
    }
  });

  router.post("/logout", (_req, res) => {
    res.clearCookie("foodchef_token");
    res.json({ message: "Logged out successfully" });
  });

  router.get("/me", requireAuth, (req, res) => {
    const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
    if (!userRow) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.json({ user: formatUser(userRow) });
  });

  router.patch("/profile", requireAuth, (req, res, next) => {
    try {
      const data = profileSchema.parse(req.body);
      const current = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
      if (!current) {
        return res.status(404).json({ error: "User not found" });
      }

      const nextName = data.name ?? current.name;
      const nextDietary =
        data.dietaryPreferences !== undefined
          ? JSON.stringify(data.dietaryPreferences)
          : current.dietary_preferences;
      const nextSkill = data.skillLevel ?? current.skill_level;

      db.prepare(
        `UPDATE users SET name = ?, dietary_preferences = ?, skill_level = ? WHERE id = ?`
      ).run(nextName, nextDietary, nextSkill, req.user.id);

      const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
      return res.json({ user: formatUser(updated) });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
