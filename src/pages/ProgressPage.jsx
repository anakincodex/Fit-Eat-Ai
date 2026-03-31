import { useState, useEffect } from "react"
import Topbar from "./Topbar"
import { getWeightHistory, getWeightStats, getWeeklyStats, addWeightEntry } from "../../lib/databaseOperations"


function SimpleLineChart({ data, height = 300, yLabel = "Weight (kg)" }) {
  if (!data || data.length < 2) {
    return (
      <div style={{
        width: "100%",
        height: height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--muted)"
      }}>
        Not enough data to display chart
      </div>
    )
  }

  const width = 700
  const padding = { top: 24, right: 24, bottom: 42, left: 52 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom

  const values = data.map(d => d.weight)
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const range = maxValue - minValue || 0.5

  const points = data.map((d, i) => {
    const x = padding.left + (i / (data.length - 1)) * innerWidth
    const y = padding.top + (1 - (d.weight - minValue) / range) * innerHeight
    return { x, y, value: d.weight }
  })

  const pathD = `M ${points.map(p => `${p.x} ${p.y}`).join(" L ")}`

  const startLabel = new Date(data[0].recorded_date).toLocaleDateString()
  const endLabel = new Date(data[data.length - 1].recorded_date).toLocaleDateString()

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: "100%", display: "block" }}>
      {/* Grid lines */}
      <line x1={padding.left} y1={padding.top} x2={padding.left} y2={height - padding.bottom} stroke="#ddd" strokeWidth="1" />
      <line x1={padding.left} y1={height - padding.bottom} x2={width - padding.right} y2={height - padding.bottom} stroke="#ddd" strokeWidth="1" />
      <line x1={padding.left} y1={padding.top + innerHeight / 2} x2={width - padding.right} y2={padding.top + innerHeight / 2} stroke="#efefef" strokeWidth="1" />

      {/* Chart line */}
      <path d={pathD} stroke="var(--orange)" strokeWidth="2" fill="none" vectorEffect="non-scaling-stroke" />

      {/* Data points */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--orange)" vectorEffect="non-scaling-stroke" />
      ))}

      {/* Y-axis labels */}
      <text x={padding.left - 8} y={padding.top + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
        {maxValue.toFixed(1)}
      </text>
      <text x={padding.left - 8} y={padding.top + innerHeight / 2 + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
        {(minValue + range / 2).toFixed(1)}
      </text>
      <text x={padding.left - 8} y={height - padding.bottom + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
        {minValue.toFixed(1)}
      </text>

      {/* Axis labels */}
      <text x={padding.left} y={height - 10} textAnchor="start" fontSize="11" fill="var(--muted)">
        {startLabel}
      </text>
      <text x={width - padding.right} y={height - 10} textAnchor="end" fontSize="11" fill="var(--muted)">
        {endLabel}
      </text>
      <text x={10} y={14} textAnchor="start" fontSize="11" fill="var(--muted)">
        {yLabel}
      </text>
    </svg>
  )
}

// Bar Chart Component
function SimpleBarChart({ data, height = 300 }) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div style={{
        width: "100%",
        height: height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--muted)"
      }}>
        No data available
      </div>
    )
  }

  const width = 700
  const padding = { top: 24, right: 24, bottom: 38, left: 24 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom

  const orderedDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const normalized = orderedDays.map((day) => ({ day, value: data[day] || 0 }))

  const values = normalized.map((d) => d.value)
  const maxValue = Math.max(...values, 1)
  const barWidth = innerWidth / (normalized.length * 1.6)
  const spacing = barWidth * 0.6

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: "100%", display: "block" }}>
      {normalized.map(({ day, value }, i) => {
        const barHeight = (value / maxValue) * innerHeight
        const x = padding.left + i * (barWidth + spacing)
        const y = padding.top + (innerHeight - barHeight)

        return (
          <g key={day}>
            <rect x={x} y={y} width={barWidth} height={barHeight} fill="var(--teal)" rx="3" />
            <text x={x + barWidth / 2} y={height - 12} textAnchor="middle" fontSize="11" fill="var(--text)">
              {day}
            </text>
            <text x={x + barWidth / 2} y={Math.max(y - 6, 12)} textAnchor="middle" fontSize="10" fill="var(--muted)">
              {value}
            </text>
          </g>
        )
      })}

      <line x1={padding.left} y1={padding.top + innerHeight} x2={width - padding.right} y2={padding.top + innerHeight} stroke="#ddd" strokeWidth="1" />
    </svg>
  )
}

export default function ProgressPage({ navigate, user, logout }) {
  const [weightHistory, setWeightHistory] = useState([])
  const [weightStats, setWeightStats] = useState({ current: 0, min: 0, max: 0, average: 0 })
  const [weeklyStats, setWeeklyStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [showWeightForm, setShowWeightForm] = useState(false)
  const [newWeight, setNewWeight] = useState("")
  const [weightNotes, setWeightNotes] = useState("")
  const [message, setMessage] = useState("")
  const [addingWeight, setAddingWeight] = useState(false)

  const loadProgress = async () => {
    if (!user?.id) return

    setLoading(true)
    try {
      const [history, stats, weekly] = await Promise.all([
        getWeightHistory(user.id, 90),
        getWeightStats(user.id),
        getWeeklyStats(user.id)
      ])

      setWeightHistory(history)
      setWeightStats(stats)
      setWeeklyStats(weekly)
    } catch (error) {
      console.error("Error loading progress data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProgress()
  }, [user?.id])

  const handleAddWeight = async () => {
    if (!newWeight || !newWeight.trim()) {
      setMessage("Please enter your weight")
      return
    }

    setAddingWeight(true)
    try {
      await addWeightEntry(user.id, parseFloat(newWeight), weightNotes)
      
      setMessage("Weight entry added successfully!")
      setNewWeight("")
      setWeightNotes("")
      setShowWeightForm(false)
      setTimeout(() => setMessage(""), 3000)
      
      // Reload progress data
      loadProgress()
    } catch (error) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setAddingWeight(false)
    }
  }

  const startWeight = weightHistory.length > 0 ? weightHistory[0].weight : 0
  const weightChange = startWeight - weightStats.current
  const goalCompletion = startWeight > 0 ? Math.max(0, Math.min(100, (weightChange / Math.abs(startWeight - 70)) * 100)) : 0

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="progress" />
      <div style={{ padding: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h1 style={{ color: "var(--blue)", margin: 0 }}>Progress Tracker</h1>
            <p style={{ color: "var(--muted)", margin: "8px 0 0 0" }}>Your fitness journey at a glance</p>
          </div>
          <button
            onClick={() => setShowWeightForm(!showWeightForm)}
            style={{
              background: "var(--teal)",
              color: "white",
              padding: "10px 24px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 14,
              fontFamily: "inherit",
              transition: "background 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#4a8979"}
            onMouseLeave={e => e.currentTarget.style.background = "var(--teal)"}
          >
            {showWeightForm ? "Hide Weight Entry" : "Log Weight Entry"}
          </button>
        </div>

        {message && (
          <div style={{
            background: message.includes("Error") ? "#ffebee" : "#e8f5e9",
            color: message.includes("Error") ? "#c62828" : "#2e7d32",
            padding: 12,
            borderRadius: 8,
            marginBottom: 20,
            fontSize: 14
          }}>
            {message}
          </div>
        )}

        {showWeightForm && (
          <div style={{
            background: "#f9fafb",
            padding: 20,
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            marginBottom: 30
          }}>
            <h3 style={{ margin: "0 0 16px 0", color: "var(--blue)" }}>Log Weight Entry</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, color: "var(--text)", fontSize: 14 }}>Weight (kg)</label>
                <input
                  type="number"
                  value={newWeight}
                  onChange={e => setNewWeight(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 12,
                    borderRadius: 8,
                    border: "1px solid #ddd",
                    fontSize: 14,
                    fontFamily: "inherit",
                  }}
                  placeholder="Enter weight in kg"
                  step="0.1"
                  min="0"
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, color: "var(--text)", fontSize: 14 }}>Notes (optional)</label>
                <input
                  type="text"
                  value={weightNotes}
                  onChange={e => setWeightNotes(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 12,
                    borderRadius: 8,
                    border: "1px solid #ddd",
                    fontSize: 14,
                    fontFamily: "inherit",
                  }}
                  placeholder="e.g., After workout"
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={handleAddWeight}
                disabled={addingWeight}
                style={{
                  background: "var(--orange)",
                  color: "white",
                  padding: "10px 24px",
                  borderRadius: 8,
                  border: "none",
                  cursor: addingWeight ? "not-allowed" : "pointer",
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: "inherit",
                  opacity: addingWeight ? 0.6 : 1
                }}
              >
                {addingWeight ? "Adding..." : "Add Weight"}
              </button>
              <button
                onClick={() => {
                  setShowWeightForm(false)
                  setNewWeight("")
                  setWeightNotes("")
                  setMessage("")
                }}
                style={{
                  background: "transparent",
                  color: "var(--muted)",
                  padding: "10px 24px",
                  borderRadius: 8,
                  border: "1px solid #ddd",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: "inherit"
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
            Loading your progress data...
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 30 }}>
              <div style={{ background: "white", padding: 30, borderRadius: 18 }}>
                <h2 style={{ color: "var(--blue)", marginTop: 0 }}>Current Weight</h2>
                <p style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>
                  {weightStats.current ? `${weightStats.current.toFixed(1)} kg` : "No data"}
                </p>
                {weightChange !== 0 && (
                  <p style={{ color: weightChange > 0 ? "#2e7d32" : "#c62828", marginTop: 8 }}>
                    {weightChange > 0 ? "↓" : "↑"} {Math.abs(weightChange).toFixed(1)} kg {weightChange > 0 ? "lost" : "gained"}
                  </p>
                )}
              </div>

              <div style={{ background: "white", padding: 30, borderRadius: 18 }}>
                <h2 style={{ color: "var(--blue)", marginTop: 0 }}>Weight Stats (90 days)</h2>
                <div style={{ fontSize: 14, color: "var(--text)" }}>
                  <div style={{ marginBottom: 8 }}>
                    <strong>Highest:</strong> {weightStats.max.toFixed(1)} kg
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <strong>Lowest:</strong> {weightStats.min.toFixed(1)} kg
                  </div>
                  <div>
                    <strong>Average:</strong> {weightStats.average.toFixed(1)} kg
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 30 }}>
              {/* Weight Trend Over Time */}
              <div style={{
                background: "white",
                borderRadius: 16,
                padding: 20,
                boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
              }}>
                <h3 style={{ color: "var(--blue)", marginTop: 0 }}>Weight Trend (Last 90 Days)</h3>
                <SimpleLineChart
                  data={weightHistory}
                  height={320}
                  yLabel="Weight (kg)"
                />
              </div>

              {/* Weekly Activity */}
              <div style={{
                background: "white",
                borderRadius: 16,
                padding: 20,
                boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
              }}>
                <h3 style={{ color: "var(--blue)", marginTop: 0 }}>Weekly Activity</h3>
                <SimpleBarChart
                  data={weeklyStats}
                  height={320}
                />
              </div>
            </div>

            {/* Weight History Table */}
            <div style={{
              background: "white",
              borderRadius: 16,
              padding: 20,
              marginTop: 30,
              boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
              overflowX: "auto"
            }}>
              <h3 style={{ color: "var(--blue)", marginTop: 0 }}>Weight History</h3>
              {weightHistory.length > 0 ? (
                <table style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 14
                }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #e0e0e0" }}>
                      <th style={{ padding: 12, textAlign: "left", color: "var(--text)", fontWeight: 600 }}>Date</th>
                      <th style={{ padding: 12, textAlign: "left", color: "var(--text)", fontWeight: 600 }}>Weight (kg)</th>
                      <th style={{ padding: 12, textAlign: "left", color: "var(--text)", fontWeight: 600 }}>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weightHistory.map((entry, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #e0e0e0" }}>
                        <td style={{ padding: 12, color: "var(--muted)" }}>
                          {new Date(entry.recorded_date).toLocaleDateString()}
                        </td>
                        <td style={{ padding: 12, fontWeight: 600, color: "var(--text)" }}>
                          {entry.weight.toFixed(1)} kg
                        </td>
                        <td style={{ padding: 12, color: "var(--muted)" }}>
                          {entry.notes || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ color: "var(--muted)", textAlign: "center", padding: 20 }}>
                  No weight entries yet. Start logging your weight from your profile!
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
