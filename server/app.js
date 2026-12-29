import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import { createAuthRouter } from "./routes/auth.js";
import { createRecipesRouter } from "./routes/recipes.js";
import { createPantryRouter } from "./routes/pantry.js";
import { createFavoritesRouter } from "./routes/favorites.js";
import { createMealPlansRouter } from "./routes/mealPlans.js";
import { createNotificationsRouter } from "./routes/notifications.js";
import { createAnalyticsRouter } from "./routes/analytics.js";
import { errorHandler } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Builds and configures the Express application with an injected SQLite database.
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {import('express').Express}
 */
export function createApp(db) {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );

  const allowedOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
  app.use(
    cors({
      origin: allowedOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  // Rate-limit auth endpoints in non-test environments
  if (process.env.NODE_ENV !== "test") {
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many authentication requests, please try again later." },
    });
    app.use("/api/auth", authLimiter);
  }

  app.get("/api/health", (_req, res) => {
    const count = db.prepare("SELECT COUNT(*) AS count FROM recipes").get().count;
    res.json({ status: "ok", service: "FoodChef API", recipesCount: count });
  });

  app.use("/api/auth", createAuthRouter(db));
  app.use("/api/recipes", createRecipesRouter(db));
  app.use("/api/pantry", createPantryRouter(db));
  app.use("/api/favorites", createFavoritesRouter(db));
  app.use("/api/meal-plans", createMealPlansRouter(db));
  app.use("/api/notifications", createNotificationsRouter(db));
  app.use("/api/analytics", createAnalyticsRouter(db));

  // Serve built Vite frontend in production
  const distPath = path.resolve(__dirname, "../dist");
  if (process.env.NODE_ENV === "production" && fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get("/{*splat}", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });

  app.use(errorHandler);

  return app;
}
