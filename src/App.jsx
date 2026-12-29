import { useCallback, useEffect, useState } from "react";
import { Sparkles, Search, SlidersHorizontal, UtensilsCrossed } from "lucide-react";
import { api } from "./services/api.js";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import AuthModal from "./components/AuthModal.jsx";
import RecipeCard from "./components/RecipeCard.jsx";
import RecipeModal from "./components/RecipeModal.jsx";
import CreateRecipeModal from "./components/CreateRecipeModal.jsx";
import PantryManager from "./components/PantryManager.jsx";
import MealPlanner from "./components/MealPlanner.jsx";
import AnalyticsDashboard from "./components/AnalyticsDashboard.jsx";
import ProfileModal from "./components/ProfileModal.jsx";
import "./App.css";

const QUICK_PRESETS = [
  "egg, rice, salt, garlic",
  "pasta, tomato, garlic, cheese",
  "chickpeas, tomato, onion, garlic",
  "bread, avocado, egg, lemon",
  "tofu, broccoli, soy sauce, garlic",
];

function App() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("discover");

  // Kitchen Finder state
  const [input, setInput] = useState("egg, rice, salt, pasta, garlic, tomato");
  const [maxTimeFilter, setMaxTimeFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [matchedRecipes, setMatchedRecipes] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [surprisePick, setSurprisePick] = useState(null);
  const [chefTip, setChefTip] = useState("");
  const [finderLoading, setFinderLoading] = useState(false);

  // Personalized recommendations
  const [recommendations, setRecommendations] = useState([]);
  const [recReason, setRecReason] = useState("");

  // Browse All state
  const [allRecipes, setAllRecipes] = useState([]);
  const [facets, setFacets] = useState({ cuisines: [], dietaryOptions: [] });
  const [browseSearch, setBrowseSearch] = useState("");
  const [browseCuisine, setBrowseCuisine] = useState("all");
  const [browseDietary, setBrowseDietary] = useState("all");
  const [browseSort, setBrowseSort] = useState("rating");
  const [browseLoading, setBrowseLoading] = useState(false);

  // Pantry & Notifications
  const [pantryItems, setPantryItems] = useState([]);
  const [pantryLoading, setPantryLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Modals & Toast
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3400);
  }, []);

  const parsedIngredients = input
    .toLowerCase()
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const loadUserData = useCallback(async () => {
    try {
      const recRes = await api.getRecommendations();
      setRecommendations(recRes.recommendations || []);
      setRecReason(recRes.reason || "");
    } catch {
      // ignore
    }

    if (!user) {
      setPantryItems([]);
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    setPantryLoading(true);
    try {
      const [pRes, nRes] = await Promise.all([api.getPantry(), api.getNotifications()]);
      setPantryItems(pRes.items || []);
      setNotifications(nRes.notifications || []);
      setUnreadCount(nRes.unreadCount || 0);
    } catch {
      // ignore
    } finally {
      setPantryLoading(false);
    }
  }, [user]);

  const loadBrowseRecipes = useCallback(async () => {
    setBrowseLoading(true);
    try {
      const res = await api.getRecipes({
        search: browseSearch,
        cuisine: browseCuisine,
        dietary: browseDietary,
        sort: browseSort,
      });
      setAllRecipes(res.recipes || []);
      if (res.facets) setFacets(res.facets);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBrowseLoading(false);
    }
  }, [browseSearch, browseCuisine, browseDietary, browseSort, showToast]);

  useEffect(() => {
    const id = setTimeout(() => {
      loadUserData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadUserData]);

  useEffect(() => {
    const id = setTimeout(() => {
      loadBrowseRecipes();
    }, 0);
    return () => clearTimeout(id);
  }, [loadBrowseRecipes]);

  async function findRecipes(overrideIngredients) {
    const list = Array.isArray(overrideIngredients) ? overrideIngredients : parsedIngredients;
    if (list.length === 0) {
      showToast("Please enter at least one ingredient", "error");
      return;
    }
    setFinderLoading(true);
    setSurprisePick(null);
    setChefTip("");
    setHasSearched(true);
    try {
      const res = await api.matchRecipes({
        ingredients: list,
        maxTime: maxTimeFilter || undefined,
        difficulty: difficultyFilter !== "all" ? difficultyFilter : undefined,
      });
      setMatchedRecipes(res.recipes || []);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setFinderLoading(false);
    }
  }

  async function handleSurpriseMe() {
    setFinderLoading(true);
    setHasSearched(true);
    try {
      const res = await api.surpriseRecipe({ ingredients: parsedIngredients });
      setSurprisePick(res.recipe);
      setChefTip(res.chefTip);
      setMatchedRecipes(res.recipe ? [res.recipe] : []);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setFinderLoading(false);
    }
  }

  async function handleToggleFavorite(recipeId, onLocalUpdate) {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.toggleFavorite(recipeId);
      const fav = res.favorited;
      onLocalUpdate?.(fav);

      const updateList = (list) =>
        list.map((r) => (r.id === recipeId ? { ...r, isFavorited: fav } : r));
      setMatchedRecipes(updateList);
      setAllRecipes(updateList);
      setRecommendations(updateList);
      showToast(fav ? "Saved to your favorites!" : "Removed from favorites");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleMarkAllRead() {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  }

  function handleCookWithPantry(pantryNames) {
    setInput(pantryNames.join(", "));
    setActiveTab("discover");
    findRecipes(pantryNames);
  }

  return (
    <div className="page-wrapper">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenCreate={() => setShowCreateModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkAllRead={handleMarkAllRead}
      />

      <main className="app-shell">
        {activeTab === "discover" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <p className="eyebrow">SMART CULINARY ASSISTANT</p>
                <h1>FoodChef</h1>
                <p className="tagline">
                  Tell me what&apos;s in your kitchen — I&apos;ll tell you what to cook.
                </p>
                <div className="hero-quick-stats">
                  <span>{allRecipes.length || 16} Curated Recipes</span>
                  <span>•</span>
                  <span>Smart Match Scoring</span>
                  <span>•</span>
                  <span>Meal Planner &amp; Pantry Sync</span>
                </div>
              </div>
            </section>

            <section className="input-card">
              <div className="input-card-header">
                <div>
                  <h2>What ingredients do you have?</h2>
                  <p className="muted-text">
                    Separate ingredients with commas, or load from your saved pantry.
                  </p>
                </div>
                {user && pantryItems.length > 0 && (
                  <button
                    type="button"
                    className="btn-pill btn-outline"
                    onClick={() => setInput(pantryItems.map((i) => i.ingredientName).join(", "))}
                  >
                    Load My Pantry ({pantryItems.length})
                  </button>
                )}
              </div>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="egg, rice, salt, pasta, tomato, garlic..."
              />

              <div className="chips-row">
                {parsedIngredients.map((item, idx) => (
                  <span key={`${item}-${idx}`} className="chip">
                    {item}
                  </span>
                ))}
              </div>

              <div className="preset-row">
                <span className="preset-label">Try a combo:</span>
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="preset-btn"
                    onClick={() => setInput(preset)}
                  >
                    {preset.split(",").slice(0, 2).join(" +")}
                  </button>
                ))}
              </div>

              <div className="finder-filters">
                <label>
                  <span>Max Time</span>
                  <select value={maxTimeFilter} onChange={(e) => setMaxTimeFilter(e.target.value)}>
                    <option value="">Any time</option>
                    <option value="15">Under 15 min</option>
                    <option value="25">Under 25 min</option>
                    <option value="40">Under 40 min</option>
                  </select>
                </label>
                <label>
                  <span>Difficulty</span>
                  <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}>
                    <option value="all">Any level</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </label>
              </div>

              <div className="actions">
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => findRecipes()}
                  disabled={finderLoading}
                >
                  <Search size={18} />
                  <span>{finderLoading ? "Matching..." : "What can I cook?"}</span>
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleSurpriseMe}
                  disabled={finderLoading}
                >
                  <Sparkles size={18} />
                  <span>Surprise me</span>
                </button>
              </div>
            </section>

            {chefTip && (
              <section className="surprise-box">
                <p className="surprise-label">Chef&apos;s Surprise Pick</p>
                <h2>{surprisePick ? surprisePick.title : "No exact match yet"}</h2>
                <p>{chefTip}</p>
              </section>
            )}

            {hasSearched && (
              <section className="results-section">
                <div className="section-top-bar">
                  <h2>
                    {matchedRecipes.length > 0
                      ? `Found ${matchedRecipes.length} Matching Recipe${matchedRecipes.length === 1 ? "" : "s"}`
                      : "No Matching Recipes"}
                  </h2>
                </div>

                {matchedRecipes.length === 0 ? (
                  <div className="panel-card empty-state">
                    <UtensilsCrossed size={36} />
                    <p>No recipes matched those filters. Try adding staples like salt, egg, tomato, or garlic.</p>
                  </div>
                ) : (
                  <div className="recipe-grid">
                    {matchedRecipes.map((recipe) => (
                      <RecipeCard
                        key={recipe.id}
                        recipe={recipe}
                        onSelect={setSelectedRecipeId}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {recommendations.length > 0 && (
              <section className="results-section">
                <div className="section-top-bar">
                  <div>
                    <h2>Recommended For You</h2>
                    <p className="muted-text">{recReason}</p>
                  </div>
                </div>
                <div className="recipe-grid">
                  {recommendations.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      onSelect={setSelectedRecipeId}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === "browse" && (
          <section className="browse-section">
            <div className="section-top-bar">
              <div>
                <h2>Explore All Recipes ({allRecipes.length})</h2>
                <p className="muted-text">Filter by cuisine, dietary needs, or sort by rating and speed.</p>
              </div>
            </div>

            <div className="panel-card filter-bar">
              <div className="search-input-wrap">
                <Search size={17} />
                <input
                  type="text"
                  value={browseSearch}
                  onChange={(e) => setBrowseSearch(e.target.value)}
                  placeholder="Search dish name or ingredient..."
                />
              </div>

              <div className="filter-selects">
                <SlidersHorizontal size={16} />
                <select value={browseCuisine} onChange={(e) => setBrowseCuisine(e.target.value)}>
                  <option value="all">All Cuisines</option>
                  {facets.cuisines.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                <select value={browseDietary} onChange={(e) => setBrowseDietary(e.target.value)}>
                  <option value="all">All Diets</option>
                  {facets.dietaryOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <select value={browseSort} onChange={(e) => setBrowseSort(e.target.value)}>
                  <option value="rating">Top Rated</option>
                  <option value="time">Fastest First</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {browseLoading ? (
              <div className="loading-state">Loading recipes...</div>
            ) : allRecipes.length === 0 ? (
              <div className="panel-card empty-state">
                <p>No recipes match your current search or filters.</p>
              </div>
            ) : (
              <div className="recipe-grid">
                {allRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onSelect={setSelectedRecipeId}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "pantry" && (
          <PantryManager
            items={pantryItems}
            loading={pantryLoading}
            onRefresh={loadUserData}
            onCookWithPantry={handleCookWithPantry}
            onOpenAuth={() => setShowAuthModal(true)}
            onToast={showToast}
          />
        )}

        {activeTab === "planner" && (
          <MealPlanner
            onSelectRecipe={setSelectedRecipeId}
            onOpenAuth={() => setShowAuthModal(true)}
            onToast={showToast}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsDashboard onSelectRecipe={setSelectedRecipeId} />
        )}
      </main>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => showToast("Welcome to FoodChef!")}
        />
      )}

      {showCreateModal && (
        <CreateRecipeModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            loadBrowseRecipes();
            loadUserData();
          }}
          onToast={showToast}
        />
      )}

      {showProfileModal && user && (
        <ProfileModal
          onClose={() => setShowProfileModal(false)}
          onSelectRecipe={setSelectedRecipeId}
          onToast={showToast}
        />
      )}

      {selectedRecipeId && (
        <RecipeModal
          recipeId={selectedRecipeId}
          onClose={() => setSelectedRecipeId(null)}
          onToggleFavorite={handleToggleFavorite}
          onOpenAuth={() => setShowAuthModal(true)}
          onToast={showToast}
          onChanged={() => {
            loadBrowseRecipes();
            loadUserData();
          }}
        />
      )}

      {toast && (
        <div className={`toast-banner ${toast.type === "error" ? "is-error" : ""}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
