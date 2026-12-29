import "dotenv/config";
import { getDb, closeDb } from "./db/database.js";
import { seedDatabase } from "./db/seed.js";
import { createApp } from "./app.js";

const PORT = Number(process.env.PORT || 3001);

const db = getDb();
seedDatabase(db);

const app = createApp(db);

const server = app.listen(PORT, () => {
  console.log(`FoodChef API running on http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
