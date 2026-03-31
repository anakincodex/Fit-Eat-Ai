import { useState } from "react"
import Topbar from "./Topbar"

const dietPlans = {
  balanced: {
    icon: "restaurant",
    label: "Balanced",
    targets: { calories: "2,100 kcal", protein: "120 g", carbs: "250 g", fat: "70 g" },
    meals: [
      { meal: "Breakfast", food: "Oats + banana + peanut butter", cal: "450 kcal" },
      { meal: "Lunch", food: "Grilled chicken + rice + mixed vegetables", cal: "650 kcal" },
      { meal: "Snack", food: "Greek yogurt + berries + nuts", cal: "280 kcal" },
      { meal: "Dinner", food: "Salmon + sweet potato + salad", cal: "620 kcal" },
    ],
  },
  vegetarian: {
    icon: "eco",
    label: "Vegetarian",
    targets: { calories: "2,000 kcal", protein: "110 g", carbs: "245 g", fat: "68 g" },
    meals: [
      { meal: "Breakfast", food: "Overnight oats + chia + berries", cal: "430 kcal" },
      { meal: "Lunch", food: "Paneer bowl + quinoa + roasted veggies", cal: "630 kcal" },
      { meal: "Snack", food: "Greek yogurt + walnuts + fruit", cal: "290 kcal" },
      { meal: "Dinner", food: "Lentil curry + brown rice + salad", cal: "610 kcal" },
    ],
  },
  vegan: {
    icon: "spa",
    label: "Vegan",
    targets: { calories: "2,000 kcal", protein: "105 g", carbs: "255 g", fat: "65 g" },
    meals: [
      { meal: "Breakfast", food: "Tofu scramble + sourdough + avocado", cal: "460 kcal" },
      { meal: "Lunch", food: "Chickpea quinoa salad + tahini dressing", cal: "610 kcal" },
      { meal: "Snack", food: "Soy yogurt + berries + pumpkin seeds", cal: "270 kcal" },
      { meal: "Dinner", food: "Lentil pasta + tomato sauce + greens", cal: "620 kcal" },
    ],
  },
  highProtein: {
    icon: "fitness_center",
    label: "High Protein",
    targets: { calories: "2,200 kcal", protein: "160 g", carbs: "210 g", fat: "72 g" },
    meals: [
      { meal: "Breakfast", food: "Egg omelet + oats + berries", cal: "480 kcal" },
      { meal: "Lunch", food: "Chicken breast + quinoa + broccoli", cal: "670 kcal" },
      { meal: "Snack", food: "Skyr + banana + almonds", cal: "300 kcal" },
      { meal: "Dinner", food: "Turkey mince bowl + veggies + potato", cal: "650 kcal" },
    ],
  },
  lowCarb: {
    icon: "monitor_weight",
    label: "Low Carb",
    targets: { calories: "1,950 kcal", protein: "135 g", carbs: "110 g", fat: "92 g" },
    meals: [
      { meal: "Breakfast", food: "Eggs + avocado + sauteed spinach", cal: "420 kcal" },
      { meal: "Lunch", food: "Grilled fish + cauliflower rice + salad", cal: "590 kcal" },
      { meal: "Snack", food: "Cottage cheese + cucumber + seeds", cal: "260 kcal" },
      { meal: "Dinner", food: "Chicken stir-fry + mixed non-starchy veg", cal: "610 kcal" },
    ],
  },
  keto: {
    icon: "local_fire_department",
    label: "Keto",
    targets: { calories: "1,900 kcal", protein: "120 g", carbs: "40 g", fat: "125 g" },
    meals: [
      { meal: "Breakfast", food: "Cheese omelet + avocado", cal: "430 kcal" },
      { meal: "Lunch", food: "Salmon + olive oil salad + nuts", cal: "620 kcal" },
      { meal: "Snack", food: "Boiled eggs + olives", cal: "240 kcal" },
      { meal: "Dinner", food: "Chicken thighs + buttered zucchini", cal: "580 kcal" },
    ],
  },
}

const restrictionsCatalog = [
  { key: "glutenFree", label: "Gluten Free" },
  { key: "lactoseFree", label: "Lactose Free" },
  { key: "nutFree", label: "Nut Free" },
  { key: "eggFree", label: "Egg Free" },
  { key: "soyFree", label: "Soy Free" },
]

const applyRestrictions = (text, restrictions) => {
  let next = text

  if (restrictions.lactoseFree) {
    next = next.replace(/Greek yogurt|Skyr|Cottage cheese|Cheese|Paneer/gi, "dairy-free alternative")
  }
  if (restrictions.glutenFree) {
    next = next.replace(/sourdough|pasta/gi, "gluten-free option")
  }
  if (restrictions.nutFree) {
    next = next.replace(/nuts|almonds|walnuts|peanut butter/gi, "seeds")
  }
  if (restrictions.eggFree) {
    next = next.replace(/Egg omelet|omelet|Boiled eggs|Eggs/gi, "chickpea scramble")
  }
  if (restrictions.soyFree) {
    next = next.replace(/Tofu|Soy yogurt/gi, "legume alternative")
  }

  return next
}

export default function DietPage({ navigate, logout }) {
  const [primaryDiet, setPrimaryDiet] = useState("balanced")
  const [restrictions, setRestrictions] = useState({
    glutenFree: false,
    lactoseFree: false,
    nutFree: false,
    eggFree: false,
    soyFree: false,
  })

  const activePlan = dietPlans[primaryDiet]
  const adaptedMeals = activePlan.meals.map((m) => ({
    ...m,
    food: applyRestrictions(m.food, restrictions),
  }))

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="diet" />
      <div style={{ padding: 40 }}>
        <h1 style={{ color: "var(--blue)" }}>Diet Preferences</h1>
        <p style={{ color: "var(--muted)" }}>Choose your primary diet style and apply food restrictions</p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 30 }}>
          <div style={{ background: "white", padding: 30, borderRadius: 18 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 30 }}>
              <div>
                <h2 style={{ color: "var(--blue)", marginBottom: 16 }}>Primary Diet Type</h2>
                {Object.entries(dietPlans).map(([key, plan]) => (
                  <label key={key} style={{ margin: "12px 0", fontSize: 16, display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                    <input
                      type="radio"
                      name="primaryDiet"
                      checked={primaryDiet === key}
                      onChange={() => setPrimaryDiet(key)}
                      style={{ width: 18, height: 18, cursor: "pointer", accentColor: "var(--teal)" }}
                    />
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{plan.icon}</span>
                    {plan.label}
                  </label>
                ))}
              </div>

              <div>
                <h2 style={{ color: "var(--blue)", marginBottom: 12 }}>Restrictions</h2>
                {restrictionsCatalog.map(({ key, label }) => (
                  <label key={key} style={{ margin: "10px 0", fontSize: 15, display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={restrictions[key]}
                      onChange={() => setRestrictions((prev) => ({ ...prev, [key]: !prev[key] }))}
                      style={{ width: 18, height: 18, cursor: "pointer", accentColor: "var(--teal)" }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div style={{ background: "white", padding: 30, borderRadius: 18 }}>
            <h2 style={{ color: "var(--blue)", marginBottom: 20 }}>Nutrition Goals ({activePlan.label})</h2>
            {[
              ["Daily Calories Target", activePlan.targets.calories],
              ["Protein Goal", activePlan.targets.protein],
              ["Carbs Limit", activePlan.targets.carbs],
              ["Fat Limit", activePlan.targets.fat],
            ].map(([label, val]) => (
              <p key={label} style={{ fontWeight: 500 }}>{label}: <strong>{val}</strong></p>
            ))}

            <div style={{ marginTop: 18, padding: 14, background: "#f6f8fa", borderRadius: 12, color: "var(--muted)", fontSize: 14 }}>
              Active restrictions: {restrictionsCatalog.filter(({ key }) => restrictions[key]).map(({ label }) => label).join(", ") || "None"}
            </div>
          </div>
        </div>

        <div style={{ background: "white", padding: 30, borderRadius: 18, marginTop: 30 }}>
          <h2 style={{ color: "var(--blue)", marginBottom: 20 }}>Daily Meal Plan</h2>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Meal", "Food", "Calories"].map(h => (
                  <th key={h} style={{ background: "var(--teal)", color: "white", fontWeight: 600, padding: 14, textAlign: "left", fontSize: 16 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {adaptedMeals.map(({ meal, food, cal }) => (
                <tr key={meal}>
                  <td style={{ padding: 14, borderBottom: "1px solid #eee" }}>{meal}</td>
                  <td style={{ padding: 14, borderBottom: "1px solid #eee" }}>{food}</td>
                  <td style={{ padding: 14, borderBottom: "1px solid #eee" }}>{cal}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p style={{ marginTop: 14, color: "var(--muted)", fontSize: 13 }}>
            Meal suggestions auto-adapt to your chosen restrictions. For medical conditions, consult a certified nutritionist.
          </p>
        </div>
      </div>
    </div>
  )
}
