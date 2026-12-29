const TOKEN_KEY = "foodchef_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new Error("Cannot connect to the FoodChef backend server. Please run 'npm run dev' to start both API and web.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status >= 500 && !data.error) {
      throw new Error("FoodChef API server is not responding. Please make sure the backend server is running.");
    }
    const detailMsg = data.details?.map((d) => d.message).join(", ");
    throw new Error(detailMsg || data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  updateProfile: (payload) => request("/auth/profile", { method: "PATCH", body: JSON.stringify(payload) }),

  // Recipes
  getRecipes: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
    ).toString();
    return request(`/recipes${qs ? `?${qs}` : ""}`);
  },
  matchRecipes: (payload) => request("/recipes/match", { method: "POST", body: JSON.stringify(payload) }),
  surpriseRecipe: (payload) => request("/recipes/surprise", { method: "POST", body: JSON.stringify(payload) }),
  getRecommendations: () => request("/recipes/recommendations"),
  getRecipeById: (id) => request(`/recipes/${id}`),
  createRecipe: (payload) => request("/recipes", { method: "POST", body: JSON.stringify(payload) }),
  deleteRecipe: (id) => request(`/recipes/${id}`, { method: "DELETE" }),
  markCooked: (id) => request(`/recipes/${id}/cook`, { method: "POST" }),
  addReview: (id, payload) => request(`/recipes/${id}/reviews`, { method: "POST", body: JSON.stringify(payload) }),

  // Pantry
  getPantry: () => request("/pantry"),
  addPantryItem: (payload) => request("/pantry", { method: "POST", body: JSON.stringify(payload) }),
  deletePantryItem: (id) => request(`/pantry/${id}`, { method: "DELETE" }),

  // Favorites
  getFavorites: () => request("/favorites"),
  toggleFavorite: (recipeId) => request(`/favorites/${recipeId}`, { method: "POST" }),

  // Meal Plans
  getMealPlans: () => request("/meal-plans"),
  addMealPlan: (payload) => request("/meal-plans", { method: "POST", body: JSON.stringify(payload) }),
  deleteMealPlan: (id) => request(`/meal-plans/${id}`, { method: "DELETE" }),
  getShoppingList: () => request("/meal-plans/shopping-list"),

  // Notifications
  getNotifications: () => request("/notifications"),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllNotificationsRead: () => request("/notifications/read-all", { method: "POST" }),

  // Analytics
  getAnalytics: () => request("/analytics/dashboard"),
};
