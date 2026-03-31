import { useState } from "react"
import Topbar from "./Topbar"

const CHEAT_FOODS = [
  { name: "Pizza (2 slices)",     cal: 570, icon: "🍕", category: "Fast Food" },
  { name: "Burger + Fries",       cal: 780, icon: "🍔", category: "Fast Food" },
  { name: "Ice Cream (1 cup)",    cal: 300, icon: "🍦", category: "Dessert" },
  { name: "Chocolate Bar",        cal: 250, icon: "🍫", category: "Dessert" },
  { name: "Fried Chicken (2 pcs)",cal: 500, icon: "🍗", category: "Fast Food" },
  { name: "Pasta Carbonara",      cal: 680, icon: "🍝", category: "Comfort Food" },
  { name: "Donuts (2 pcs)",       cal: 490, icon: "🍩", category: "Dessert" },
  { name: "Nachos + Dip",         cal: 620, icon: "🌮", category: "Snacks" },
  { name: "Milkshake (large)",    cal: 680, icon: "🥤", category: "Drinks" },
  { name: "Cheesecake (slice)",   cal: 410, icon: "🍰", category: "Dessert" },
  { name: "Hot Dog",              cal: 290, icon: "🌭", category: "Fast Food" },
  { name: "Crisps (full bag)",    cal: 530, icon: "🍟", category: "Snacks" },
]

const CATEGORIES = ["All", "Fast Food", "Dessert", "Comfort Food", "Snacks", "Drinks"]
const TIPS = [
  "Limit cheat meals to once a week for best results 💪",
  "Drink an extra glass of water after your cheat meal 💧",
  "A cheat meal resets your metabolism — enjoy guilt-free! 🎉",
  "Try to eat your cheat meal earlier in the day ☀️",
  "Go for a 20-min walk after — burns ~100 kcal! 🚶",
]

export default function CheatPage({ navigate, logout }) {
  const [log, setLog] = useState([])
  const [filter, setFilter] = useState("All")
  const [budget, setBudget] = useState(800)
  const [customName, setCustomName] = useState("")
  const [customCal, setCustomCal] = useState("")
  const [tipIdx] = useState(() => Math.floor(Math.random() * TIPS.length))

  const totalConsumed = log.reduce((s, e) => s + e.cal, 0)
  const remaining = budget - totalConsumed
  const pct = Math.min(100, (totalConsumed / budget) * 100)

  const addItem = (item) => setLog(l => [...l, { ...item, id: Date.now() }])
  const removeItem = (id) => setLog(l => l.filter(e => e.id !== id))

  const addCustom = () => {
    const cal = parseInt(customCal)
    if (!customName.trim() || isNaN(cal) || cal <= 0) return
    addItem({ name: customName.trim(), cal, icon: "🍽️", category: "Custom" })
    setCustomName("")
    setCustomCal("")
  }

  const filtered = filter === "All" ? CHEAT_FOODS : CHEAT_FOODS.filter(f => f.category === filter)

  const barColor = pct < 60 ? "var(--teal)" : pct < 85 ? "var(--orange)" : "#f5576c"

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="cheat" />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: 40 }}>

        <h1 style={{ color: "var(--blue)" }}>Cheat Day Tracker 🍕</h1>
        <p style={{ color: "var(--muted)", marginTop: -6, marginBottom: 28 }}>
          Everyone deserves a treat. Log what you eat and stay mindful.
        </p>

        {/* Tip banner */}
        <div style={{
          background: "linear-gradient(135deg, #fff3cd, #ffe8a1)",
          borderRadius: 14, padding: "16px 20px", marginBottom: 32,
          display: "flex", alignItems: "center", gap: 12
        }}>
          <span style={{ fontSize: 24 }}>💡</span>
          <p style={{ margin: 0, fontWeight: 600, color: "var(--blue)", fontSize: 14 }}>{TIPS[tipIdx]}</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 30 }}>
          {/* Left — food picker */}
          <div>
            {/* Budget bar */}
            <div style={{ background: "white", borderRadius: 18, padding: 24, marginBottom: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h2 style={{ margin: 0 }}>Calorie Budget</h2>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>Budget:</span>
                  <input
                    type="number" value={budget} onChange={e => setBudget(+e.target.value || 800)}
                    style={{ width: 80, padding: "4px 10px", borderRadius: 8, border: "1.5px solid #e0e0e0", fontFamily: "inherit", fontWeight: 700, fontSize: 15, textAlign: "center" }}
                  />
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>kcal</span>
                </div>
              </div>
              <div style={{ background: "#f0f0f0", borderRadius: 99, height: 14, overflow: "hidden", marginBottom: 10 }}>
                <div style={{ width: `${pct}%`, background: barColor, borderRadius: 99, height: "100%", transition: "width 0.4s ease, background 0.4s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: barColor }}>{totalConsumed} kcal consumed</span>
                <span style={{ fontSize: 13, color: remaining >= 0 ? "var(--teal)" : "#f5576c", fontWeight: 700 }}>
                  {remaining >= 0 ? `${remaining} kcal remaining` : `${Math.abs(remaining)} kcal over budget!`}
                </span>
              </div>
            </div>

            {/* Category filter */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setFilter(cat)} style={{
                  padding: "7px 16px", borderRadius: 20, border: "none",
                  cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13,
                  background: filter === cat ? "var(--blue)" : "white",
                  color: filter === cat ? "white" : "var(--muted)",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)", transition: "all 0.15s"
                }}>{cat}</button>
              ))}
            </div>

            {/* Food grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
              {filtered.map(food => (
                <div key={food.name} onClick={() => addItem(food)} style={{
                  background: "white", borderRadius: 16, padding: "20px 16px",
                  textAlign: "center", cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                  border: "1.5px solid transparent", transition: "all 0.2s"
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--orange)"; e.currentTarget.style.transform = "translateY(-2px)" }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "transparent"; e.currentTarget.style.transform = "none" }}
                >
                  <div style={{ fontSize: 40, marginBottom: 8 }}>{food.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--blue)", marginBottom: 4, lineHeight: 1.3 }}>{food.name}</div>
                  <div style={{ color: "var(--orange)", fontWeight: 800, fontSize: 16 }}>{food.cal}</div>
                  <div style={{ color: "var(--muted)", fontSize: 11 }}>kcal · tap to add</div>
                </div>
              ))}
            </div>

            {/* Custom item */}
            <div style={{ background: "white", borderRadius: 16, padding: 20, marginTop: 24, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <p style={{ margin: "0 0 12px", fontWeight: 700, color: "var(--blue)" }}>+ Add custom item</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input value={customName} onChange={e => setCustomName(e.target.value)}
                  placeholder="Food name" style={{ flex: "2 1 160px", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e0e0e0", fontFamily: "inherit" }} />
                <input value={customCal} onChange={e => setCustomCal(e.target.value)}
                  placeholder="kcal" type="number" style={{ flex: "1 1 80px", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e0e0e0", fontFamily: "inherit" }} />
                <button onClick={addCustom} className="btn" style={{ padding: "10px 20px" }}>Add</button>
              </div>
            </div>
          </div>

          {/* Right — log */}
          <div>
            <div style={{ background: "white", borderRadius: 18, padding: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.05)", position: "sticky", top: 80 }}>
              <h2 style={{ margin: "0 0 16px" }}>Today's Log</h2>

              {log.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🍽️</div>
                  <p style={{ margin: 0, fontSize: 14 }}>Tap any food to log it here</p>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 380, overflowY: "auto" }}>
                    {log.map(entry => (
                      <div key={entry.id} style={{
                        display: "flex", alignItems: "center", gap: 12,
                        background: "var(--bg)", borderRadius: 12, padding: "10px 14px"
                      }}>
                        <span style={{ fontSize: 22 }}>{entry.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text)" }}>{entry.name}</div>
                          <div style={{ fontSize: 12, color: "var(--orange)", fontWeight: 700 }}>{entry.cal} kcal</div>
                        </div>
                        <button onClick={() => removeItem(entry.id)} style={{
                          background: "none", border: "none", cursor: "pointer",
                          color: "var(--muted)", fontSize: 18, lineHeight: 1, padding: 4
                        }}>×</button>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #eee" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontWeight: 600, color: "var(--muted)", fontSize: 13 }}>Total</span>
                      <span style={{ fontWeight: 800, color: "var(--orange)", fontSize: 18 }}>{totalConsumed} kcal</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: 600, color: "var(--muted)", fontSize: 13 }}>Items logged</span>
                      <span style={{ fontWeight: 700, color: "var(--blue)", fontSize: 14 }}>{log.length}</span>
                    </div>
                    <button onClick={() => setLog([])} style={{
                      marginTop: 16, width: "100%", padding: "10px",
                      background: "none", border: "1.5px solid #f5576c", borderRadius: 10,
                      color: "#f5576c", fontWeight: 700, fontFamily: "inherit", cursor: "pointer", fontSize: 13
                    }}>Clear log</button>
                  </div>
                </>
              )}

              {/* Motivational message */}
              {totalConsumed > 0 && (
                <div style={{
                  marginTop: 16, padding: 14, borderRadius: 12,
                  background: remaining >= 0 ? "#e8f8f0" : "#fff0f0",
                  color: remaining >= 0 ? "var(--teal)" : "#f5576c",
                  fontSize: 13, fontWeight: 600, textAlign: "center"
                }}>
                  {remaining >= 0
                    ? `✅ You're within budget — great mindfulness!`
                    : `⚠️ Over budget — drink some water and go for a walk!`}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}