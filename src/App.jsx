import { useState } from "react";
import "./App.css";

const recipes = [
  {
    name: "Golden Egg Fried Rice",
    ingredients: ["egg", "rice", "salt"],
    extras: ["oil", "pepper", "spring onion"],
    time: "18 min",
    difficulty: "Easy",
    steps: [
      "Scramble the egg in a hot pan.",
      "Add cooked rice and salt.",
      "Toss everything until warm and slightly crisp.",
      "Finish with pepper or spring onion if available.",
    ],
  },
  {
    name: "Simple Pasta Bowl",
    ingredients: ["pasta", "salt"],
    extras: ["tomato", "garlic", "cheese"],
    time: "22 min",
    difficulty: "Easy",
    steps: [
      "Boil pasta in salted water.",
      "Make a quick sauce with tomato or garlic if available.",
      "Mix pasta with the sauce.",
      "Top with cheese if you have it.",
    ],
  },
  {
    name: "Veggie Omelette",
    ingredients: ["egg", "salt"],
    extras: ["onion", "tomato", "spinach", "cheese"],
    time: "12 min",
    difficulty: "Easy",
    steps: [
      "Beat eggs with salt.",
      "Add chopped vegetables if available.",
      "Cook in a pan until fluffy.",
      "Fold and serve hot.",
    ],
  },
];

const surpriseTips = [
  "Chef says: add a tiny bit of butter at the end for a richer taste.",
  "Chef says: cook on medium heat for better flavor, not high heat.",
  "Chef says: a pinch of pepper can make simple food taste special.",
  "Chef says: garnish with herbs, cheese, or chili flakes if you have them.",
];

function App() {
  const [input, setInput] = useState("egg, rice, salt, pasta");
  const [results, setResults] = useState([]);
  const [surpriseMode, setSurpriseMode] = useState(false);
  const [chefTip, setChefTip] = useState("");

  const ingredients = input
    .toLowerCase()
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  function getMatchedRecipes() {
    return recipes.filter((recipe) =>
      recipe.ingredients.some((item) => ingredients.includes(item))
    );
  }

  function findRecipes() {
    setSurpriseMode(false);
    setChefTip("");

    const matched = getMatchedRecipes();
    setResults(matched);
  }

  function surpriseMe() {
    const matched = getMatchedRecipes();

    if (matched.length === 0) {
      setSurpriseMode(true);
      setChefTip("Chef says: add ingredients like egg, rice, pasta, salt, or tomato.");
      setResults([]);
      return;
    }

    const randomRecipe = matched[Math.floor(Math.random() * matched.length)];
    const randomTip = surpriseTips[Math.floor(Math.random() * surpriseTips.length)];

    setSurpriseMode(true);
    setChefTip(randomTip);
    setResults([randomRecipe]);
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <h1>FoodChef</h1>
        <p className="tagline">
          Tell me what's in your kitchen — I'll tell you what to cook.
        </p>
      </section>

      <section className="input-card">
        <h2>What ingredients do you have?</h2>

        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="egg, rice, salt, pasta"
        />

        <div className="actions">
          <button className="primary-button" onClick={findRecipes}>
            What can I cook?
          </button>

          <button className="secondary-button" onClick={surpriseMe}>
            Surprise me
          </button>
        </div>
      </section>

      {surpriseMode && (
        <section className="surprise-box">
          <p className="surprise-label">Chef's surprise pick</p>
          <h2>{results.length > 0 ? results[0].name : "No recipe found yet"}</h2>
          <p>{chefTip}</p>
        </section>
      )}

      <section className="recipe-grid">
        {results.map((recipe) => (
          <article className="recipe-card" key={recipe.name}>
            <div className="recipe-body">
              <h3>{recipe.name}</h3>
              <p>A delicious homemade dish from your available ingredients.</p>

              <div className="recipe-meta">
                <span className="badge">{recipe.time}</span>
                <span className="badge">{recipe.difficulty}</span>
              </div>

              <h4>Ingredients Used</h4>
              <ul>
                {recipe.ingredients.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <h4>Optional Extras</h4>
              <ul>
                {recipe.extras.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <h4>Steps</h4>
              <ol>
                {recipe.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;



// import { useState } from "react";
// import "./App.css";

// const recipes = [
//   {
//     name: "Golden Egg Fried Rice",
//     ingredients: ["egg", "rice", "salt"],
//     extras: ["oil", "pepper", "spring onion"],
//     time: "18 min",
//     difficulty: "Easy",
//     steps: [
//       "Scramble the egg in a hot pan.",
//       "Add cooked rice and salt.",
//       "Toss everything until warm and slightly crisp.",
//       "Finish with pepper or spring onion if available.",
//     ],
//   },
//   {
//     name: "Simple Pasta Bowl",
//     ingredients: ["pasta", "salt"],
//     extras: ["tomato", "garlic", "cheese"],
//     time: "22 min",
//     difficulty: "Easy",
//     steps: [
//       "Boil pasta in salted water.",
//       "Make a quick sauce with tomato or garlic if available.",
//       "Mix pasta with the sauce.",
//       "Top with cheese if you have it.",
//     ],
//   },
//   {
//     name: "Veggie Omelette",
//     ingredients: ["egg", "salt"],
//     extras: ["onion", "tomato", "spinach", "cheese"],
//     time: "12 min",
//     difficulty: "Easy",
//     steps: [
//       "Beat eggs with salt.",
//       "Add chopped vegetables if available.",
//       "Cook in a pan until fluffy.",
//       "Fold and serve hot.",
//     ],
//   },
// ];

// function App() {
//   const [input, setInput] = useState("egg, rice, salt, pasta");
//   const [results, setResults] = useState([]);

//   const ingredients = input
//     .toLowerCase()
//     .split(",")
//     .map((item) => item.trim())
//     .filter(Boolean);

//   function findRecipes() {
//     const matched = recipes.filter((recipe) =>
//       recipe.ingredients.some((item) => ingredients.includes(item))
//     );
//     setResults(matched);
//   }

//   function surpriseMe() {
//     const matched = recipes.filter((recipe) =>
//       recipe.ingredients.some((item) => ingredients.includes(item))
//     );
//     if (matched.length > 0) {
//       setResults([matched[Math.floor(Math.random() * matched.length)]]);
//     }
//   }

//   return (
//     <main className="app-shell">
//       <section className="hero">
//         <h1>FoodChef</h1>
//         <p className="tagline">
//           Tell me what's in your kitchen — I'll tell you what to cook.
//         </p>
//       </section>

//       <section className="input-card">
//         <h2>What ingredients do you have?</h2>

//         <textarea
//           value={input}
//           onChange={(event) => setInput(event.target.value)}
//           placeholder="egg, rice, salt, pasta"
//         />

//         <div className="actions">
//           <button className="primary-button" onClick={findRecipes}>
//             What can I cook?
//           </button>
//           <button className="secondary-button" onClick={surpriseMe}>
//             Surprise me
//           </button>
//         </div>
//       </section>

//       <section className="recipe-grid">
//         {results.map((recipe) => (
//           <article className="recipe-card" key={recipe.name}>
//             <div className="recipe-body">
//               <h3>{recipe.name}</h3>
//               <p>A delicious homemade dish from your available ingredients.</p>

//               <div className="recipe-meta">
//                 <span className="badge">{recipe.time}</span>
//                 <span className="badge">{recipe.difficulty}</span>
//               </div>

//               <h4>Ingredients Used</h4>
//               <ul>
//                 {recipe.ingredients.map((item) => (
//                   <li key={item}>{item}</li>
//                 ))}
//               </ul>

//               <h4>Optional Extras</h4>
//               <ul>
//                 {recipe.extras.map((item) => (
//                   <li key={item}>{item}</li>
//                 ))}
//               </ul>

//               <h4>Steps</h4>
//               <ol>
//                 {recipe.steps.map((step) => (
//                   <li key={step}>{step}</li>
//                 ))}
//               </ol>
//             </div>
//           </article>
//         ))}
//       </section>
//     </main>
//   );
// }

// export default App;
// // import "./App.css";

