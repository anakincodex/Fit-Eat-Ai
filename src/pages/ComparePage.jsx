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

const FIELDS = [
  { label: "Calories", key: "calories", unit: "kcal", color: "var(--orange)", icon: "local_fire_department", higherIsBetter: false },
  { label: "Protein",  key: "protein",  unit: "g",    color: "var(--teal)",   icon: "fitness_center",       higherIsBetter: true  },
  { label: "Carbs",    key: "carbs",    unit: "g",    color: "var(--blue)",   icon: "grain",                higherIsBetter: false },
  { label: "Fat",      key: "fat",      unit: "g",    color: "var(--yellow)", icon: "water_drop",           higherIsBetter: false },
  { label: "Fiber",    key: "fiber",    unit: "g",    color: "var(--green)",  icon: "eco",                  higherIsBetter: true  },
  { label: "Sugar",    key: "sugar",    unit: "g",    color: "#e74c3c",       icon: "cake",                 higherIsBetter: false },
  { label: "Sodium",   key: "sodium",   unit: "mg",   color: "#8e44ad",       icon: "science",              higherIsBetter: false },
]

function getNutrient(food, id) {
  if (!food) return 0
  const n = food.foodNutrients?.find(n => n.nutrientId === id)
  return n ? Math.round(n.value * 10) / 10 : 0
}

function getMacros(food) {
  if (!food) return {}
  return Object.fromEntries(
    Object.entries(NUTRIENT_IDS).map(([key, id]) => [key, getNutrient(food, id)])
  )
}

function FoodSearchPanel({ slot, food, onSelect }) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)

  const search = useCallback(async (q) => {
    if (!q.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`${USDA_SEARCH}?query=${encodeURIComponent(q)}&pageSize=6&api_key=${USDA_API_KEY}`)
      const data = await res.json()
      setResults(data.foods || [])
      setOpen(true)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const pick = (f) => {
    onSelect(f)
    setQuery(f.description)
    setOpen(false)
    setResults([])
  }

  const macros = getMacros(food)

  return (
    <div style={{ background: "white", borderRadius: 18, padding: 28, boxShadow: "0 4px 16px rgba(0,0,0,0.06)", position: "relative" }}>
      <h2 style={{ color: "var(--blue)", marginBottom: 18 }}>Food {slot}</h2>

      {/* Search */}
      <div style={{ display: "flex", gap: 10, marginBottom: 4 }}>
        <input
          type="text"
          placeholder="Search food..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Enter" && search(query)}
          style={{
            flex: 1, padding: "11px 14px", borderRadius: 10,
            border: "1.5px solid #ddd", fontSize: 14,
            fontFamily: "inherit", outline: "none", color: "var(--text)"
          }}
        />
        <button onClick={() => search(query)} disabled={loading} style={{
          background: "var(--orange)", color: "white", border: "none",
          borderRadius: 10, padding: "11px 18px", fontWeight: 700,
          fontSize: 14, cursor: "pointer", fontFamily: "inherit",
          opacity: loading ? 0.7 : 1
        }}>
          {loading ? "..." : "Go"}
        </button>
      </div>

      {/* Dropdown results */}
      {open && results.length > 0 && (
        <div style={{
          position: "absolute", left: 28, right: 28, top: 130,
          background: "white", borderRadius: 12, boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
          zIndex: 100, overflow: "hidden", border: "1px solid #eee"
        }}>
          {results.map((f, i) => (
            <div key={f.fdcId || i} onClick={() => pick(f)} style={{
              padding: "12px 16px", cursor: "pointer", fontSize: 14,
              borderBottom: i < results.length - 1 ? "1px solid #f5f5f5" : "none",
              transition: "background 0.1s"
            }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--bg)"}
              onMouseLeave={e => e.currentTarget.style.background = "white"}
            >
              <p style={{ margin: 0, fontWeight: 600, color: "var(--blue)" }}>{f.description}</p>
              <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>{f.brandOwner || f.foodCategory || "USDA"}</p>
            </div>
          ))}
        </div>
      )}

      {/* Selected food display */}
      {food ? (
        <div style={{ marginTop: 20 }}>
          <div style={{ background: "linear-gradient(135deg, var(--orange), #ff9a5c)", borderRadius: 14, padding: 20, textAlign: "center", marginBottom: 18 }}>
            <p style={{ margin: "0 0 4px", fontSize: 13, color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>CALORIES / 100g</p>
            <p style={{ margin: 0, fontSize: 42, fontWeight: 800, color: "white" }}>{macros.calories}</p>
          </div>
          {FIELDS.filter(f => f.key !== "calories").map(({ label, key, unit, color, icon }) => (
            <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f5f5f5" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color }}>{icon}</span>
                <span style={{ fontSize: 14, color: "var(--muted)" }}>{label}</span>
              </div>
              <span style={{ fontWeight: 700, color, fontSize: 16 }}>{macros[key]} {unit}</span>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 48, color: "#ddd", display: "block", marginBottom: 10 }}>search</span>
          <p style={{ margin: 0, fontSize: 14 }}>Search and select a food</p>
        </div>
      )}
    </div>
  )
}

export default function ComparePage({ navigate, logout }) {
  const [foodA, setFoodA] = useState(null)
  const [foodB, setFoodB] = useState(null)

  const macrosA = getMacros(foodA)
  const macrosB = getMacros(foodB)
  const canCompare = foodA && foodB

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="compare" />
      <div style={{ padding: 40, maxWidth: 1200, margin: "0 auto" }}>
        <h1 style={{ color: "var(--blue)" }}>Compare Foods</h1>

        {/* Two food panels */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 30, position: "relative" }}>
          <FoodSearchPanel slot="A" food={foodA} onSelect={setFoodA} />
          <FoodSearchPanel slot="B" food={foodB} onSelect={setFoodB} />

          {/* VS divider centered between both cards */}
          {canCompare && (
            <div style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 20,
              pointerEvents: "none"
            }}>
              <span style={{
                display: "inline-block", background: "var(--blue)", color: "white",
                borderRadius: "50%", width: 48, height: 48, lineHeight: "48px",
                fontWeight: 800, fontSize: 16, boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                textAlign: "center"
              }}>VS</span>
            </div>
          )}
        </div>

        {/* Comparison table */}
        {canCompare && (
          <div style={{ background: "white", borderRadius: 18, padding: 30, marginTop: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            <h2 style={{ color: "var(--blue)", marginBottom: 24 }}>Head-to-Head Comparison</h2>
            <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 20 }}>All values per 100g · ✅ = better value for that nutrient</p>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ background: "var(--teal)", color: "white", padding: "14px 18px", textAlign: "left", borderRadius: "10px 0 0 0" }}>Nutrient</th>
                    <th style={{ background: "var(--teal)", color: "white", padding: "14px 18px", textAlign: "center", maxWidth: 160 }}>
                      {foodA.description.slice(0, 30)}{foodA.description.length > 30 ? "…" : ""}
                    </th>
                    <th style={{ background: "var(--teal)", color: "white", padding: "14px 18px", textAlign: "center", maxWidth: 160 }}>
                      {foodB.description.slice(0, 30)}{foodB.description.length > 30 ? "…" : ""}
                    </th>
                    <th style={{ background: "var(--teal)", color: "white", padding: "14px 18px", textAlign: "center", borderRadius: "0 10px 0 0" }}>Winner</th>
                  </tr>
                </thead>
                <tbody>
                  {FIELDS.map(({ label, key, unit, color, icon, higherIsBetter }, i) => {
                    const a = macrosA[key]
                    const b = macrosB[key]
                    const aWins = higherIsBetter ? a > b : a < b
                    const bWins = higherIsBetter ? b > a : b < a
                    const tie = a === b

                    return (
                      <tr key={key} style={{ background: i % 2 === 0 ? "white" : "var(--bg)" }}>
                        <td style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 8 }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 18, color }}>{icon}</span>
                          <span style={{ fontWeight: 600, color: "var(--text)" }}>{label}</span>
                        </td>
                        <td style={{ padding: "14px 18px", textAlign: "center", fontWeight: aWins ? 700 : 400, color: aWins ? color : "var(--muted)" }}>
                          {a} {unit} {aWins && "✅"}
                        </td>
                        <td style={{ padding: "14px 18px", textAlign: "center", fontWeight: bWins ? 700 : 400, color: bWins ? color : "var(--muted)" }}>
                          {b} {unit} {bWins && "✅"}
                        </td>
                        <td style={{ padding: "14px 18px", textAlign: "center" }}>
                          {tie ? (
                            <span style={{ color: "var(--muted)", fontWeight: 600, fontSize: 13 }}>Tie</span>
                          ) : (
                            <span style={{
                              background: color + "22", color, fontWeight: 700,
                              padding: "4px 12px", borderRadius: 20, fontSize: 13
                            }}>
                              {aWins ? foodA.description.split(" ")[0] : foodB.description.split(" ")[0]}
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!canCompare && (
          <div style={{ textAlign: "center", padding: "50px 0", color: "var(--muted)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 56, color: "#ddd", display: "block", marginBottom: 12 }}>compare</span>
            <p style={{ fontSize: 16, fontWeight: 600 }}>Search both foods above to see the comparison</p>
          </div>
        )}
      </div>
    </div>
  )
}