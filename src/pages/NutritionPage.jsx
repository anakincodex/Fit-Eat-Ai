import { useState, useCallback } from "react"
import Topbar from "./Topbar"

const USDA_API_KEY = "OeSf6zWCc7Sxvorpm2TqHPQISqvJKRgjQdd57UDc" 
const USDA_SEARCH = "https://api.nal.usda.gov/fdc/v1/foods/search"

const NUTRIENT_IDS = {
  calories: 1008,
  protein:  1003,
  carbs:    1005,
  fat:      1004,
  fiber:    1079,
  sugar:    2000,
  sodium:   1093,
}

const QUICK_SEARCHES = ["egg", "chicken breast", "rice", "oats", "banana", "milk", "salmon", "broccoli", "apple", "almonds"]

function getNutrient(food, id) {
  const n = food.foodNutrients?.find(n => n.nutrientId === id)
  return n ? Math.round(n.value * 10) / 10 : 0
}

function MacroBar({ label, value, max, color }) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0)
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)" }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{value}g</span>
      </div>
      <div style={{ background: "#f0f0f0", borderRadius: 99, height: 8, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, background: color, borderRadius: 99, height: "100%", transition: "width 0.5s ease" }} />
      </div>
    </div>
  )
}

function FoodCard({ food, onClick }) {
  const cal     = getNutrient(food, NUTRIENT_IDS.calories)
  const protein = getNutrient(food, NUTRIENT_IDS.protein)
  const carbs   = getNutrient(food, NUTRIENT_IDS.carbs)
  const fat     = getNutrient(food, NUTRIENT_IDS.fat)

  return (
    <div
      onClick={() => onClick(food)}
      style={{
        background: "white", borderRadius: 16, padding: 22,
        cursor: "pointer", transition: "all 0.2s",
        border: "1.5px solid transparent",
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.border = "1.5px solid var(--orange)"
        e.currentTarget.style.transform = "translateY(-3px)"
        e.currentTarget.style.boxShadow = "0 10px 28px rgba(0,0,0,0.1)"
      }}
      onMouseLeave={e => {
        e.currentTarget.style.border = "1.5px solid transparent"
        e.currentTarget.style.transform = "none"
        e.currentTarget.style.boxShadow = "0 2px 10px rgba(0,0,0,0.05)"
      }}
    >
      <h3 style={{ margin: "0 0 4px", color: "var(--blue)", fontSize: 15, lineHeight: 1.3 }}>
        {food.description}
      </h3>
      <p style={{ margin: "0 0 14px", fontSize: 12, color: "var(--muted)" }}>
        {food.brandOwner || food.foodCategory || "USDA"} · per 100g
      </p>

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "var(--orange)" }}>{cal}</p>
          <p style={{ margin: 0, fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>KCAL</p>
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "var(--teal)" }}>{protein}g</p>
          <p style={{ margin: 0, fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>PROTEIN</p>
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "var(--blue)" }}>{carbs}g</p>
          <p style={{ margin: 0, fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>CARBS</p>
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "var(--yellow)" }}>{fat}g</p>
          <p style={{ margin: 0, fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>FAT</p>
        </div>
      </div>

      <MacroBar label="Protein" value={protein} max={50} color="var(--teal)" />
      <MacroBar label="Carbs"   value={carbs}   max={80} color="var(--blue)" />
      <MacroBar label="Fat"     value={fat}     max={40} color="var(--yellow)" />
    </div>
  )
}

function FoodModal({ food, onClose }) {
  if (!food) return null
  const cal     = getNutrient(food, NUTRIENT_IDS.calories)
  const protein = getNutrient(food, NUTRIENT_IDS.protein)
  const carbs   = getNutrient(food, NUTRIENT_IDS.carbs)
  const fat     = getNutrient(food, NUTRIENT_IDS.fat)
  const fiber   = getNutrient(food, NUTRIENT_IDS.fiber)
  const sugar   = getNutrient(food, NUTRIENT_IDS.sugar)
  const sodium  = getNutrient(food, NUTRIENT_IDS.sodium)

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white", borderRadius: 20, padding: 36,
        maxWidth: 520, width: "100%", maxHeight: "85vh",
        overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
          <h2 style={{ margin: 0, color: "var(--blue)", fontSize: 20 }}>{food.description}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "var(--muted)" }}>×</button>
        </div>
        <p style={{ margin: "0 0 24px", fontSize: 13, color: "var(--muted)" }}>
          {food.brandOwner || food.foodCategory || "USDA"} · Values per 100g
        </p>

        {/* Calorie spotlight */}
        <div style={{ background: "linear-gradient(135deg, var(--orange), #ff9a5c)", borderRadius: 16, padding: 24, textAlign: "center", marginBottom: 24 }}>
          <p style={{ margin: 0, fontSize: 48, fontWeight: 800, color: "white" }}>{cal}</p>
          <p style={{ margin: 0, fontSize: 14, color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>CALORIES per 100g</p>
        </div>

        {/* Macros */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Protein", val: protein, color: "var(--teal)" },
            { label: "Carbs",   val: carbs,   color: "var(--blue)" },
            { label: "Fat",     val: fat,     color: "var(--yellow)" },
          ].map(({ label, val, color }) => (
            <div key={label} style={{ background: "var(--bg)", borderRadius: 12, padding: 16, textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color }}>{val}g</p>
              <p style={{ margin: 0, fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Extra nutrients */}
        <div style={{ borderTop: "1px solid #eee", paddingTop: 20 }}>
          <p style={{ margin: "0 0 14px", fontWeight: 700, color: "var(--blue)", fontSize: 14 }}>More Nutrients</p>
          {[
            { label: "Fiber",  val: fiber,  unit: "g" },
            { label: "Sugar",  val: sugar,  unit: "g" },
            { label: "Sodium", val: sodium, unit: "mg" },
          ].map(({ label, val, unit }) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f5f5f5" }}>
              <span style={{ color: "var(--muted)", fontSize: 14 }}>{label}</span>
              <span style={{ fontWeight: 700, color: "var(--text)", fontSize: 14 }}>{val} {unit}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function NutritionPage({ navigate, logout }) {
  const [query, setQuery]       = useState("")
  const [results, setResults]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)
  const [searched, setSearched] = useState(false)
  const [modal, setModal]       = useState(null)

  const search = useCallback(async (q) => {
    if (!q.trim()) return
    setLoading(true)
    setError(null)
    setSearched(true)
    try {
      const res = await fetch(`${USDA_SEARCH}?query=${encodeURIComponent(q)}&pageSize=12&api_key=${USDA_API_KEY}`)
      if (!res.ok) throw new Error("USDA API error")
      const data = await res.json()
      setResults(data.foods || [])
    } catch (err) {
      setError("Could not fetch nutrition data. Check your connection or API key.")
    } finally {
      setLoading(false)
    }
  }, [])

  const handleKey = (e) => { if (e.key === "Enter") search(query) }

  const handleQuick = (term) => {
    setQuery(term)
    search(term)
  }

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="nutrition" />
      <div style={{ padding: 40, maxWidth: 1200, margin: "0 auto" }}>
        <h1 style={{ color: "var(--blue)" }}>Nutrition Info</h1>
        {/* Search bar */}
        <div style={{ display: "flex", gap: 12, marginTop: 28, marginBottom: 20 }}>
          <input
            type="text"
            placeholder="Search any food (e.g. chicken breast, oats, banana...)"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
            style={{
              flex: 1, padding: "14px 20px", borderRadius: 14,
              border: "1.5px solid #ddd", fontSize: 16,
              fontFamily: "inherit", outline: "none", color: "var(--text)",
            }}
          />
          <button
            onClick={() => search(query)}
            disabled={loading}
            style={{
              background: "var(--orange)", color: "white", border: "none",
              borderRadius: 14, padding: "14px 28px", fontWeight: 700,
              fontSize: 15, cursor: loading ? "not-allowed" : "pointer",
              fontFamily: "inherit", opacity: loading ? 0.7 : 1, transition: "all 0.2s"
            }}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {/* Quick search chips */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
          {QUICK_SEARCHES.map(term => (
            <button key={term} onClick={() => handleQuick(term)} style={{
              padding: "7px 16px", borderRadius: 20, border: "1.5px solid #ddd",
              background: query === term ? "var(--blue)" : "white",
              color: query === term ? "white" : "var(--muted)",
              fontWeight: 600, fontSize: 13, cursor: "pointer",
              fontFamily: "inherit", transition: "all 0.2s", textTransform: "capitalize"
            }}>
              {term}
            </button>
          ))}
        </div>

        {/* States */}
        {error && (
          <div style={{ background: "#fff0f0", border: "1px solid #ffcccc", borderRadius: 12, padding: 20, marginBottom: 24, color: "#c0392b" }}>
            ⚠️ {error}
          </div>
        )}

        {!searched && !loading && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "var(--muted)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 64, display: "block", marginBottom: 16, color: "#ddd" }}>nutrition</span>
            <p style={{ fontSize: 18, fontWeight: 600 }}>Search any food above</p>
            <p style={{ fontSize: 14 }}>Get real nutritional data from the USDA database</p>
          </div>
        )}

        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ display: "inline-block", width: 40, height: 40, border: "4px solid #eee", borderTopColor: "var(--orange)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <p style={{ color: "var(--muted)", marginTop: 16 }}>Fetching from USDA...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        )}

        {!loading && searched && results.length === 0 && !error && (
          <p style={{ textAlign: "center", color: "var(--muted)", padding: 40 }}>No results found. Try a different search term.</p>
        )}

        {/* Results grid */}
        {!loading && results.length > 0 && (
          <>
            <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 20 }}>
              Showing {results.length} results for "<strong>{query}</strong>" — click any card for full details
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
              {results.map((food, i) => (
                <FoodCard key={food.fdcId || i} food={food} onClick={setModal} />
              ))}
            </div>
          </>
        )}
      </div>

      <FoodModal food={modal} onClose={() => setModal(null)} />
    </div>
  )
}