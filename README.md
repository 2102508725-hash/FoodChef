# FoodChef — Full-Stack Smart Culinary & Pantry Platform

**FoodChef** is a full-stack recipe discovery, pantry management, and meal-planning application. Tell FoodChef what ingredients you have in your kitchen and it intelligently scores, ranks, and recommends dishes you can cook right now—or shows you exactly what's missing.

## Key Features

- **Intelligent Kitchen Finder**: Enter comma-separated ingredients (or load your saved pantry) to rank recipes by match percentage, highlight missing ingredients, and filter by prep/cook time and difficulty.
- **Chef's Surprise Pick**: Randomized smart pick from your matching ingredients paired with culinary tips.
- **Explore All Recipes**: Search across 16+ seeded international dishes, filter by cuisine and dietary tags (`Vegetarian`, `Vegan`, `Gluten-Free`, `Dairy-Free`, `High-Protein`), and sort by rating, speed, or newest.
- **Interactive Cooking Mode**: Scale servings (`0.5x` to `3x`), check off steps as you cook, and use the built-in kitchen countdown timer.
- **Smart Pantry Sync**: Save your kitchen inventory by category (`Produce`, `Dairy & Eggs`, `Grains`, `Proteins`, `Spices`, `Pantry`) and match recipes in one click.
- **Weekly Meal Planner & Smart Shopping List**: Schedule recipes by date and meal type (`Breakfast`, `Lunch`, `Dinner`, `Snack`). The shopping list automatically subtracts ingredients already in your pantry.
- **Community Reviews & Favorites**: Rate dishes (1–5 stars), leave tasting notes, save favorites, and publish your own recipes.
- **Kitchen Analytics & Notifications**: Track meals cooked, pantry readiness, cuisine distribution, and in-app notifications.
- **Authentication & Security**: JWT + `httpOnly` cookie sessions, `bcryptjs` password hashing, `zod` input validation, `helmet` headers, and rate-limited auth routes.

## Tech Stack

- **Frontend**: React 19, Vite 8, Lucide Icons, custom responsive CSS
- **Backend**: Node.js 24, Express 5, Zod, Helmet, Express Rate Limit
- **Database**: SQLite via Node's built-in `node:sqlite` (`DatabaseSync`) with foreign keys & WAL mode
- **Testing**: Node built-in test runner (`node --test`)

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment** (optional for local dev; defaults work out of the box):
   ```bash
   cp .env.example .env
   ```

3. **Run in development** (starts both Express API on `:5000` and Vite on `:5173`):
   ```bash
   npm run dev:all
   ```

4. **Run in production**:
   ```bash
   npm run build
   npm start
   ```

### Demo Accounts (Seeded Automatically)

- **Standard User**: `demo@foodchef.app` / `ChefDemo123!` (pre-loaded with 8 pantry ingredients)
- **Admin User**: `admin@foodchef.app` / `ChefAdmin123!`

## Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Backend HTTP port |
| `NODE_ENV` | `development` | `development`, `production`, or `test` |
| `JWT_SECRET` | dev fallback | Required secret string in production |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |
| `DB_PATH` | `./server/data/foodchef.db` | SQLite database file path |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

## API Endpoints

- `GET /api/health` — Service & DB health check
- `POST /api/auth/register` / `POST /api/auth/login` / `POST /api/auth/logout`
- `GET /api/auth/me` / `PATCH /api/auth/profile`
- `GET /api/recipes` — Search, filter, and sort recipes
- `POST /api/recipes/match` — Ingredient matching & scoring engine
- `POST /api/recipes/surprise` — Smart surprise recipe picker
- `GET /api/recipes/recommendations` — Personalized picks
- `GET /api/recipes/:id` / `POST /api/recipes` / `DELETE /api/recipes/:id`
- `POST /api/recipes/:id/cook` / `POST /api/recipes/:id/reviews`
- `GET /api/pantry` / `POST /api/pantry` / `DELETE /api/pantry/:id`
- `GET /api/favorites` / `POST /api/favorites/:recipeId`
- `GET /api/meal-plans` / `POST /api/meal-plans` / `DELETE /api/meal-plans/:id`
- `GET /api/meal-plans/shopping-list`
- `GET /api/notifications` / `PATCH /api/notifications/:id/read` / `POST /api/notifications/read-all`
- `GET /api/analytics/dashboard`

## Testing & Linting

```bash
npm test       # Run API integration test suite
npm run lint   # Run ESLint across frontend & backend
npm run build  # Build production frontend bundle
```

## Docker Deployment

```bash
docker build -t foodchef .
docker run -p 5000:5000 -e JWT_SECRET=your-production-secret foodchef
```
