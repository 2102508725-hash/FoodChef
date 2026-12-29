import bcrypt from "bcryptjs";

const INITIAL_RECIPES = [
  {
    slug: "golden-egg-fried-rice",
    title: "Golden Egg Fried Rice",
    description: "Fluffy day-old rice wok-tossed with silky scrambled eggs, toasted aromatics, and crisp scallions.",
    cuisine: "Asian",
    category: "Quick Meals",
    prep_time_minutes: 6,
    cook_time_minutes: 12,
    servings: 2,
    difficulty: "Easy",
    calories: 420,
    dietary_tags: ["Vegetarian", "Dairy-Free"],
    ingredients: ["egg", "rice", "salt"],
    extras: ["oil", "pepper", "spring onion", "soy sauce", "garlic"],
    steps: [
      "Heat a wide pan or wok over medium-high heat with a splash of oil.",
      "Scramble beaten eggs with a pinch of salt until just set, then break into fluffy curds.",
      "Add cooked, cooled rice and toss briskly so every grain coats in golden egg.",
      "Season with salt, pepper, and a dash of soy sauce, finishing with sliced spring onion.",
    ],
    chef_tip: "Day-old chilled rice fries up crisp and separate instead of turning mushy.",
    cover_gradient: "linear-gradient(135deg, #c6532e, #f2b63f)",
  },
  {
    slug: "simple-pasta-bowl",
    title: "Simple Garlic & Tomato Pasta Bowl",
    description: "Al dente pasta emulsified in a glossy garlic-tomato pan sauce with fresh herbs and aged cheese.",
    cuisine: "Italian",
    category: "Comfort Food",
    prep_time_minutes: 5,
    cook_time_minutes: 17,
    servings: 2,
    difficulty: "Easy",
    calories: 480,
    dietary_tags: ["Vegetarian"],
    ingredients: ["pasta", "salt"],
    extras: ["tomato", "garlic", "cheese", "olive oil", "basil"],
    steps: [
      "Boil pasta in generously salted water until al dente, reserving 1/2 cup of pasta water.",
      "Gently sizzle sliced garlic and chopped tomato in olive oil until jammy.",
      "Toss drained pasta into the pan with a splash of starchy pasta water to emulsify.",
      "Finish off-heat with grated cheese and cracked black pepper.",
    ],
    chef_tip: "Starchy pasta water is the secret to turning simple oil and tomatoes into a velvety sauce.",
    cover_gradient: "linear-gradient(135deg, #8c2f24, #e46d38)",
  },
  {
    slug: "veggie-omelette",
    title: "Herb & Veggie Fluffy Omelette",
    description: "Tender French-style folded omelette packed with sautéed garden vegetables and melted cheese.",
    cuisine: "French",
    category: "Breakfast",
    prep_time_minutes: 5,
    cook_time_minutes: 7,
    servings: 1,
    difficulty: "Easy",
    calories: 310,
    dietary_tags: ["Vegetarian", "Gluten-Free", "High-Protein"],
    ingredients: ["egg", "salt"],
    extras: ["onion", "tomato", "spinach", "cheese", "butter"],
    steps: [
      "Whisk eggs with salt and a teaspoon of water until airy.",
      "Sauté diced onion, tomato, and spinach in a small knob of butter for 2 minutes.",
      "Pour eggs over medium-low heat, gently pulling edges inward as curds form.",
      "Sprinkle cheese down the center, fold into thirds, and slide onto a warm plate.",
    ],
    chef_tip: "Cook on medium-low heat so the exterior stays golden and tender without browning.",
    cover_gradient: "linear-gradient(135deg, #5e7c54, #f0b84b)",
  },
  {
    slug: "creamy-mushroom-risotto",
    title: "Creamy Garlic Mushroom Risotto",
    description: "Slow-stirred Arborio rice infused with earthy mushrooms, caramelized shallots, and Parmesan.",
    cuisine: "Italian",
    category: "Dinner",
    prep_time_minutes: 10,
    cook_time_minutes: 28,
    servings: 3,
    difficulty: "Medium",
    calories: 540,
    dietary_tags: ["Vegetarian", "Gluten-Free"],
    ingredients: ["rice", "mushroom", "garlic", "butter", "salt"],
    extras: ["onion", "cheese", "thyme", "black pepper"],
    steps: [
      "Sauté sliced mushrooms in butter until deeply browned; set half aside for garnish.",
      "Toast rice with minced garlic and onion for 2 minutes until edges turn translucent.",
      "Ladle warm broth or salted water in 1/2-cup additions, stirring until absorbed.",
      "Beat in cold butter and grated cheese off-heat for a glossy restaurant finish.",
    ],
    chef_tip: "Warm your cooking liquid first so you never shock the rice grains mid-simmer.",
    cover_gradient: "linear-gradient(135deg, #4b2e22, #b6532f)",
  },
  {
    slug: "spicy-chickpea-masala",
    title: "Smoky Spiced Chickpea Masala",
    description: "Hearty chickpeas simmered in a rich cumin, tomato, and ginger-garlic curry sauce.",
    cuisine: "Indian",
    category: "Dinner",
    prep_time_minutes: 10,
    cook_time_minutes: 20,
    servings: 3,
    difficulty: "Easy",
    calories: 390,
    dietary_tags: ["Vegan", "Gluten-Free", "Dairy-Free", "High-Protein"],
    ingredients: ["chickpeas", "tomato", "onion", "garlic", "salt"],
    extras: ["cumin", "turmeric", "chili", "cilantro", "ginger"],
    steps: [
      "Sauté finely chopped onion until golden brown, then stir in minced garlic and ginger.",
      "Toast cumin and turmeric for 30 seconds until fragrant.",
      "Add chopped tomatoes and simmer until thickened into a rich masala base.",
      "Fold in chickpeas and 1/2 cup water, simmering 10 minutes; garnish with cilantro.",
    ],
    chef_tip: "Lightly mash a few chickpeas with the back of your spoon to thicken the gravy naturally.",
    cover_gradient: "linear-gradient(135deg, #b93632, #f4b63f)",
  },
  {
    slug: "honey-garlic-salmon",
    title: "Pan-Seared Honey Garlic Salmon",
    description: "Crisp-skinned salmon fillets glazed in a sticky caramelized honey, soy, and garlic reduction.",
    cuisine: "Asian",
    category: "Dinner",
    prep_time_minutes: 5,
    cook_time_minutes: 12,
    servings: 2,
    difficulty: "Medium",
    calories: 490,
    dietary_tags: ["Gluten-Free", "Dairy-Free", "High-Protein"],
    ingredients: ["salmon", "garlic", "honey", "salt"],
    extras: ["soy sauce", "lemon", "butter", "sesame"],
    steps: [
      "Pat salmon dry and season generously with salt.",
      "Sear skin-side down in a hot skillet for 4 minutes until crisp, then flip.",
      "Add minced garlic, honey, and a splash of soy sauce or lemon juice.",
      "Spoon the bubbling glaze over the fillets for 2 minutes until lacquered.",
    ],
    chef_tip: "Pat the fish completely dry before searing so it browns instead of steaming.",
    cover_gradient: "linear-gradient(135deg, #d75a35, #792f3a)",
  },
  {
    slug: "mediterranean-quinoa-bowl",
    title: "Mediterranean Quinoa Power Bowl",
    description: "Fluffy quinoa layered with crisp cucumber, juicy tomatoes, olives, and lemon-herb vinaigrette.",
    cuisine: "Mediterranean",
    category: "Healthy",
    prep_time_minutes: 10,
    cook_time_minutes: 15,
    servings: 2,
    difficulty: "Easy",
    calories: 360,
    dietary_tags: ["Vegan", "Gluten-Free", "Dairy-Free"],
    ingredients: ["quinoa", "tomato", "cucumber", "lemon", "salt"],
    extras: ["olive oil", "feta", "chickpeas", "oregano"],
    steps: [
      "Simmer rinsed quinoa in salted water for 15 minutes, then fluff with a fork.",
      "Dice cucumber and tomatoes into bite-sized pieces.",
      "Whisk lemon juice, olive oil, salt, and oregano into a bright dressing.",
      "Toss everything together in bowls and top with feta or chickpeas if desired.",
    ],
    chef_tip: "Always rinse quinoa under cold water first to remove its natural bitter coating.",
    cover_gradient: "linear-gradient(135deg, #526f43, #a8c686)",
  },
  {
    slug: "crispy-tofu-stir-fry",
    title: "Crispy Sesame Tofu & Broccoli Stir-Fry",
    description: "Golden pan-crisped tofu cubes tossed with tender-crisp broccoli in a savory ginger glaze.",
    cuisine: "Asian",
    category: "Healthy",
    prep_time_minutes: 10,
    cook_time_minutes: 15,
    servings: 2,
    difficulty: "Easy",
    calories: 370,
    dietary_tags: ["Vegan", "Dairy-Free", "High-Protein"],
    ingredients: ["tofu", "broccoli", "garlic", "soy sauce"],
    extras: ["rice", "sesame", "ginger", "chili"],
    steps: [
      "Press tofu dry, cube, and pan-sear in oil until golden on all sides.",
      "Toss in broccoli florets with 2 tablespoons of water and cover 2 minutes to steam-crisp.",
      "Stir in garlic, ginger, and soy sauce until glossy.",
      "Serve immediately over steamed rice with sesame seeds.",
    ],
    chef_tip: "Let the tofu sit undisturbed in the hot pan for 3 minutes before flipping for a crisp crust.",
    cover_gradient: "linear-gradient(135deg, #3c6e47, #e9a13b)",
  },
  {
    slug: "classic-avocado-toast",
    title: "Poached Egg & Chili Avocado Toast",
    description: "Crunchy sourdough topped with lemon-mashed avocado, runny egg, and flaky chili flakes.",
    cuisine: "American",
    category: "Breakfast",
    prep_time_minutes: 5,
    cook_time_minutes: 5,
    servings: 1,
    difficulty: "Easy",
    calories: 340,
    dietary_tags: ["Vegetarian", "Dairy-Free"],
    ingredients: ["bread", "avocado", "egg", "salt"],
    extras: ["lemon", "chili", "pepper", "tomato"],
    steps: [
      "Toast thick-cut bread until deeply golden and crisp.",
      "Mash ripe avocado with salt and a squeeze of lemon juice.",
      "Fry or poach an egg until the white is set and yolk remains runny.",
      "Spread avocado on toast, crown with the egg, and finish with chili flakes.",
    ],
    chef_tip: "A squeeze of lemon keeps the avocado vibrant green and brightens the richness.",
    cover_gradient: "linear-gradient(135deg, #6f8d51, #f4b63f)",
  },
  {
    slug: "black-bean-tacos",
    title: "Zesty Black Bean & Corn Street Tacos",
    description: "Warm charred tortillas filled with smoky cumin black beans, sweet corn, and lime-kissed slaw.",
    cuisine: "Mexican",
    category: "Quick Meals",
    prep_time_minutes: 8,
    cook_time_minutes: 10,
    servings: 2,
    difficulty: "Easy",
    calories: 410,
    dietary_tags: ["Vegan", "Dairy-Free"],
    ingredients: ["tortilla", "black beans", "onion", "lime", "salt"],
    extras: ["corn", "avocado", "cilantro", "cumin", "cheese"],
    steps: [
      "Char tortillas briefly over a dry skillet until pliable with blistered spots.",
      "Warm black beans with sautéed onion, cumin, and a splash of water.",
      "Spoon beans into tortillas and top with corn, avocado, and cilantro.",
      "Squeeze fresh lime juice generously over every taco.",
    ],
    chef_tip: "Wrap warmed tortillas in a clean kitchen towel so they stay steamy and soft.",
    cover_gradient: "linear-gradient(135deg, #a63a2b, #e99b35)",
  },
  {
    slug: "lemon-herb-chicken-skillet",
    title: "One-Pan Lemon Herb Garlic Chicken",
    description: "Juicy pan-roasted chicken thighs basted in garlic, rosemary, and bright lemon butter.",
    cuisine: "Mediterranean",
    category: "Dinner",
    prep_time_minutes: 8,
    cook_time_minutes: 22,
    servings: 2,
    difficulty: "Medium",
    calories: 520,
    dietary_tags: ["Gluten-Free", "High-Protein"],
    ingredients: ["chicken", "lemon", "garlic", "butter", "salt"],
    extras: ["potato", "spinach", "rosemary", "pepper"],
    steps: [
      "Season chicken generously with salt and pepper.",
      "Sear in a hot skillet until golden brown on both sides, about 5 minutes per side.",
      "Add smashed garlic cloves, butter, and lemon slices to the pan.",
      "Baste chicken with the pan juices until cooked through and tender.",
    ],
    chef_tip: "Let chicken rest 5 minutes off-heat before slicing so the juices stay locked inside.",
    cover_gradient: "linear-gradient(135deg, #8c2f24, #d48c37)",
  },
  {
    slug: "shakshuka-skillet",
    title: "Spiced Tomato & Poached Egg Shakshuka",
    description: "Eggs gently poached in a bubbling, cumin-scented tomato and bell pepper skillet sauce.",
    cuisine: "Middle Eastern",
    category: "Breakfast",
    prep_time_minutes: 8,
    cook_time_minutes: 17,
    servings: 2,
    difficulty: "Easy",
    calories: 350,
    dietary_tags: ["Vegetarian", "Gluten-Free"],
    ingredients: ["egg", "tomato", "onion", "garlic", "salt"],
    extras: ["bell pepper", "cumin", "feta", "bread", "cilantro"],
    steps: [
      "Sauté diced onion and bell pepper in olive oil until soft.",
      "Stir in garlic, cumin, and crushed or chopped tomatoes; simmer 8 minutes.",
      "Make shallow wells in the sauce and crack an egg into each.",
      "Cover and cook 4–5 minutes until whites are set; serve with crusty bread.",
    ],
    chef_tip: "Spoon a little hot tomato sauce over the egg whites while covering to cook evenly.",
    cover_gradient: "linear-gradient(135deg, #b93632, #e46d38)",
  },
  {
    slug: "peanut-sesame-noodles",
    title: "10-Minute Spicy Peanut Sesame Noodles",
    description: "Silky noodles coated in a creamy peanut butter, soy, garlic, and chili-lime dressing.",
    cuisine: "Asian",
    category: "Quick Meals",
    prep_time_minutes: 5,
    cook_time_minutes: 8,
    servings: 2,
    difficulty: "Easy",
    calories: 470,
    dietary_tags: ["Vegan", "Dairy-Free"],
    ingredients: ["noodles", "peanut butter", "soy sauce", "garlic"],
    extras: ["cucumber", "spring onion", "chili", "lime", "sesame"],
    steps: [
      "Boil noodles according to package directions, saving 1/4 cup cooking water.",
      "Whisk peanut butter, soy sauce, minced garlic, and warm noodle water until smooth.",
      "Toss hot drained noodles in the sauce until glossy.",
      "Top with shredded cucumber, spring onions, and chili.",
    ],
    chef_tip: "Warm noodle water loosens peanut butter into a silky, restaurant-style sauce.",
    cover_gradient: "linear-gradient(135deg, #7a2e1d, #e99b35)",
  },
  {
    slug: "garlic-butter-shrimp-scampi",
    title: "Garlic Butter Lemon Shrimp Scampi",
    description: "Plump shrimp sautéed in sizzling garlic butter, bright lemon zest, and parsley.",
    cuisine: "Italian",
    category: "Dinner",
    prep_time_minutes: 6,
    cook_time_minutes: 8,
    servings: 2,
    difficulty: "Easy",
    calories: 380,
    dietary_tags: ["Gluten-Free", "High-Protein"],
    ingredients: ["shrimp", "garlic", "butter", "lemon", "salt"],
    extras: ["pasta", "parsley", "chili", "pepper"],
    steps: [
      "Pat shrimp dry and season with salt.",
      "Melt butter over medium-high heat and sear shrimp 90 seconds per side until pink.",
      "Add minced garlic and lemon juice, tossing for 30 seconds until fragrant.",
      "Serve immediately over pasta or with crusty bread to soak up the butter.",
    ],
    chef_tip: "Pull shrimp off the heat the moment they curl into a C-shape—an O-shape means overcooked.",
    cover_gradient: "linear-gradient(135deg, #c6532e, #ffd98e)",
  },
  {
    slug: "banana-oat-pancakes",
    title: "Fluffy Banana Oat Pancakes",
    description: "Naturally sweet, wholesome blender pancakes made with ripe banana, oats, and warm cinnamon.",
    cuisine: "American",
    category: "Breakfast",
    prep_time_minutes: 5,
    cook_time_minutes: 10,
    servings: 2,
    difficulty: "Easy",
    calories: 320,
    dietary_tags: ["Vegetarian", "Gluten-Free"],
    ingredients: ["banana", "oats", "egg", "milk"],
    extras: ["cinnamon", "honey", "butter", "berries"],
    steps: [
      "Blend ripe banana, rolled oats, egg, milk, and a pinch of salt until smooth.",
      "Rest batter 3 minutes so the oats hydrate and thicken.",
      "Pour 1/4-cup rounds onto a lightly buttered skillet over medium-low heat.",
      "Flip when bubbles form on top and cook 2 minutes more; drizzle with honey.",
    ],
    chef_tip: "The spottier the banana, the sweeter and fluffier your pancakes will be.",
    cover_gradient: "linear-gradient(135deg, #d48c37, #ffe4a8)",
  },
  {
    slug: "french-onion-grilled-cheese",
    title: "Caramelized Onion & Gruyère Grilled Cheese",
    description: "Crisp butter-toasted sourdough stuffed with sweet slow-caramelized onions and melted cheese.",
    cuisine: "French",
    category: "Comfort Food",
    prep_time_minutes: 5,
    cook_time_minutes: 25,
    servings: 1,
    difficulty: "Medium",
    calories: 560,
    dietary_tags: ["Vegetarian"],
    ingredients: ["bread", "onion", "cheese", "butter", "salt"],
    extras: ["thyme", "garlic", "pepper"],
    steps: [
      "Slowly cook sliced onions in butter and salt over medium-low heat for 18 minutes until jammy.",
      "Layer caramelized onions and generous slices of cheese between two slices of bread.",
      "Toast in a buttered skillet over medium-low heat for 3–4 minutes per side.",
      "Slice diagonally while molten and crisp.",
    ],
    chef_tip: "Use medium-low heat so the cheese melts completely before the bread gets too dark.",
    cover_gradient: "linear-gradient(135deg, #7f331f, #f0b84b)",
  },
];

/**
 * Seeds the database with demo users and initial recipes if empty.
 * Idempotent: safe to call on every server startup.
 * @param {import('node:sqlite').DatabaseSync} db
 */
export function seedDatabase(db) {
  const userCount = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;

  let demoUserId;
  if (userCount === 0) {
    const adminHash = bcrypt.hashSync("ChefAdmin123!", 10);
    const demoHash = bcrypt.hashSync("ChefDemo123!", 10);

    const insertUser = db.prepare(
      `INSERT INTO users (name, email, password_hash, role, dietary_preferences, skill_level, avatar_color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    const adminRes = insertUser.run(
      "Chef Mateo",
      "admin@foodchef.app",
      adminHash,
      "admin",
      JSON.stringify(["High-Protein"]),
      "Pro",
      "#8c2f24"
    );

    const demoRes = insertUser.run(
      "Aria Kitchen",
      "demo@foodchef.app",
      demoHash,
      "user",
      JSON.stringify(["Vegetarian"]),
      "Intermediate",
      "#c6532e"
    );

    demoUserId = Number(demoRes.lastInsertRowid);

    // Seed demo pantry items
    const insertPantry = db.prepare(
      `INSERT INTO pantry_items (user_id, ingredient_name, quantity, unit, category) VALUES (?, ?, ?, ?, ?)`
    );
    const starterPantry = [
      ["egg", "6", "pcs", "Dairy & Eggs"],
      ["rice", "2", "cups", "Grains"],
      ["salt", "1", "jar", "Spices"],
      ["pasta", "400", "g", "Grains"],
      ["tomato", "4", "pcs", "Produce"],
      ["garlic", "1", "bulb", "Produce"],
      ["olive oil", "1", "bottle", "Pantry"],
      ["cheese", "200", "g", "Dairy & Eggs"],
    ];
    for (const [name, qty, unit, cat] of starterPantry) {
      insertPantry.run(demoUserId, name, qty, unit, cat);
    }

    // Welcome notification for demo user
    db.prepare(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`
    ).run(
      demoUserId,
      "Welcome to FoodChef!",
      "Your starter pantry is loaded with 8 ingredients. Try 'What can I cook?' or check your Meal Planner.",
      "success"
    );

    // Use admin as author for curated recipes
    const adminId = Number(adminRes.lastInsertRowid);
    demoUserId = adminId;
  } else {
    const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    demoUserId = admin ? admin.id : null;
  }

  const recipeCount = db.prepare("SELECT COUNT(*) AS count FROM recipes").get().count;
  if (recipeCount === 0) {
    const insertRecipe = db.prepare(
      `INSERT INTO recipes (
        slug, title, description, cuisine, category,
        prep_time_minutes, cook_time_minutes, servings, difficulty, calories,
        dietary_tags, ingredients, extras, steps, chef_tip, cover_gradient, author_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const r of INITIAL_RECIPES) {
      insertRecipe.run(
        r.slug,
        r.title,
        r.description,
        r.cuisine,
        r.category,
        r.prep_time_minutes,
        r.cook_time_minutes,
        r.servings,
        r.difficulty,
        r.calories,
        JSON.stringify(r.dietary_tags),
        JSON.stringify(r.ingredients),
        JSON.stringify(r.extras),
        JSON.stringify(r.steps),
        r.chef_tip,
        r.cover_gradient,
        demoUserId
      );
    }

    // Seed a couple of initial reviews so ratings look authentic
    const demoUser = db.prepare("SELECT id FROM users WHERE email = 'demo@foodchef.app'").get();
    if (demoUser) {
      const firstThree = db.prepare("SELECT id FROM recipes LIMIT 3").all();
      const insertReview = db.prepare(
        `INSERT OR IGNORE INTO reviews (user_id, recipe_id, rating, comment) VALUES (?, ?, ?, ?)`
      );
      const sampleComments = [
        "Super fast weeknight dinner! Crisp edges and great flavor.",
        "The pasta water trick made the sauce so silky.",
        "Fluffy and delicious—added spinach and feta!",
      ];
      firstThree.forEach((rec, idx) => {
        insertReview.run(demoUser.id, rec.id, 5 - (idx % 2), sampleComments[idx]);
      });
    }
  }
}
