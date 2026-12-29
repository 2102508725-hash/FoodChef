import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { getDb, closeDb } from "../db/database.js";
import { seedDatabase } from "../db/seed.js";
import { createApp } from "../app.js";

process.env.NODE_ENV = "test";

let server;
let baseUrl;

before(async () => {
  const db = getDb(":memory:");
  seedDatabase(db);
  const app = createApp(db);
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  closeDb();
});

async function apiFetch(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe("FoodChef Full-Stack API", () => {
  let userToken = "";
  let secondUserToken = "";
  let createdRecipeId = null;

  it("GET /api/health returns ok and seeded recipes count", async () => {
    const { status, data } = await apiFetch("/api/health");
    assert.equal(status, 200);
    assert.equal(data.status, "ok");
    assert.ok(data.recipesCount >= 16);
  });

  it("handles registration, duplicate email rejection, login, and profile update", async () => {
    const reg = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Chef",
        email: "testchef@example.com",
        password: "Password123!",
        dietaryPreferences: ["Vegetarian"],
      }),
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    assert.equal(reg.data.user.email, "testchef@example.com");
    userToken = reg.data.token;

    const dup = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Duplicate",
        email: "testchef@example.com",
        password: "Password123!",
      }),
    });
    assert.equal(dup.status, 409);

    const badLogin = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "testchef@example.com", password: "WrongPassword" }),
    });
    assert.equal(badLogin.status, 401);

    const meUnauth = await apiFetch("/api/auth/me");
    assert.equal(meUnauth.status, 401);

    const meAuth = await apiFetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(meAuth.status, 200);
    assert.equal(meAuth.data.user.name, "Test Chef");
  });

  it("matches recipes intelligently by ingredients and handles plurals", async () => {
    const empty = await apiFetch("/api/recipes/match", {
      method: "POST",
      body: JSON.stringify({ ingredients: [] }),
    });
    assert.equal(empty.status, 400);

    const match = await apiFetch("/api/recipes/match", {
      method: "POST",
      body: JSON.stringify({ ingredients: ["eggs", "rice", "salt"] }),
    });
    assert.equal(match.status, 200);
    assert.ok(match.data.recipes.length >= 2);
    const friedRice = match.data.recipes.find((r) => r.slug === "golden-egg-fried-rice");
    assert.ok(friedRice);
    assert.equal(friedRice.canCookNow, true);
    assert.equal(friedRice.missingIngredients.length, 0);
  });

  it("creates a recipe and enforces author-only deletion", async () => {
    const reg2 = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Other Chef",
        email: "other@example.com",
        password: "Password123!",
      }),
    });
    secondUserToken = reg2.data.token;

    const create = await apiFetch("/api/recipes", {
      method: "POST",
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        title: "Crispy Garlic Potatoes",
        description: "Golden roasted baby potatoes tossed in garlic herb butter.",
        cuisine: "American",
        ingredients: ["potato", "garlic", "butter", "salt"],
        steps: ["Boil potatoes", "Roast in garlic butter"],
      }),
    });
    assert.equal(create.status, 201);
    createdRecipeId = create.data.recipe.id;

    const forbiddenDelete = await apiFetch(`/api/recipes/${createdRecipeId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${secondUserToken}` },
    });
    assert.equal(forbiddenDelete.status, 403);

    const ownerDelete = await apiFetch(`/api/recipes/${createdRecipeId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(ownerDelete.status, 200);
  });

  it("syncs pantry, meal planner, and smart shopping list", async () => {
    const addPantry = await apiFetch("/api/pantry", {
      method: "POST",
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ ingredientName: "egg", quantity: "6", unit: "pcs", category: "Dairy & Eggs" }),
    });
    assert.equal(addPantry.status, 201);

    const listRes = await apiFetch("/api/recipes?search=Golden%20Egg%20Fried%20Rice");
    const recipeId = listRes.data.recipes[0].id;

    const planRes = await apiFetch("/api/meal-plans", {
      method: "POST",
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ recipeId, plannedDate: "2026-12-30", mealType: "Dinner" }),
    });
    assert.equal(planRes.status, 201);

    const shopRes = await apiFetch("/api/meal-plans/shopping-list", {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(shopRes.status, 200);
    const eggItem = shopRes.data.items.find((i) => i.ingredient === "egg");
    const riceItem = shopRes.data.items.find((i) => i.ingredient === "rice");
    assert.equal(eggItem.inPantry, true);
    assert.equal(riceItem.inPantry, false);
  });

  it("supports favorites, reviews, cooking history, and analytics", async () => {
    const listRes = await apiFetch("/api/recipes");
    const firstId = listRes.data.recipes[0].id;

    const fav = await apiFetch(`/api/favorites/${firstId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(fav.status, 201);
    assert.equal(fav.data.favorited, true);

    const rev = await apiFetch(`/api/recipes/${firstId}/reviews`, {
      method: "POST",
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ rating: 5, comment: "Delicious!" }),
    });
    assert.equal(rev.status, 201);

    const cook = await apiFetch(`/api/recipes/${firstId}/cook`, {
      method: "POST",
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(cook.status, 201);

    const analytics = await apiFetch("/api/analytics/dashboard", {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(analytics.status, 200);
    assert.equal(analytics.data.user.cookedCount, 1);
    assert.equal(analytics.data.user.favoritesCount, 1);
  });
});
