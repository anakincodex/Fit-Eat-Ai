import { useEffect, useState } from "react"
import Topbar from "./Topbar"
import { getUserProfile, getWeightHistory, getWorkoutHistory } from "../../lib/databaseOperations"
import { estimateGoalTimeline, healthyWeightRangeForHeight, buildProjectionSeries, buildWeeklyAdherence } from "../../lib/planInsights"

function WeightProjectionChart({ actualWeights, projectedWeights }) {
  const width = 760
  const height = 260
  const padding = 30

  const actualPoints = actualWeights
    .map((entry, idx) => ({ x: idx, y: Number(entry.weight) }))
    .filter((p) => Number.isFinite(p.y))
  const actualLastX = actualPoints.length ? actualPoints[actualPoints.length - 1].x : 0
  const projectedPoints = projectedWeights
    .map((entry) => ({ x: actualLastX + entry.week, y: Number(entry.weight) }))
    .filter((p) => Number.isFinite(p.y))
  const allPoints = [...actualPoints, ...projectedPoints]

  if (!allPoints.length) {
    return (
      <div style={{ background: "white", borderRadius: 16, padding: 20, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 12px", color: "var(--blue)" }}>Weight Trend and Projection</h3>
        <div style={{ background: "#f8fafc", borderRadius: 12, padding: 22, color: "var(--muted)", fontSize: 14 }}>
          No weight data yet. Log weight entries to see a trend.
        </div>
      </div>
    )
  }

  const minX = Math.min(...allPoints.map((p) => p.x))
  const maxX = Math.max(...allPoints.map((p) => p.x))
  const minY = Math.min(...allPoints.map((p) => p.y))
  const maxY = Math.max(...allPoints.map((p) => p.y))

  const toX = (x) => {
    if (maxX === minX) return padding
    return padding + ((x - minX) / (maxX - minX)) * (width - padding * 2)
  }

  const toY = (y) => {
    if (maxY === minY) return height / 2
    return height - padding - ((y - minY) / (maxY - minY)) * (height - padding * 2)
  }

  const pathFrom = (points) => points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.x)} ${toY(p.y)}`)
    .join(" ")

  return (
    <div style={{ background: "white", borderRadius: 16, padding: 20, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
      <h3 style={{ margin: "0 0 12px", color: "var(--blue)" }}>Weight Trend and Projection</h3>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto" }}>
        <rect x="0" y="0" width={width} height={height} fill="#f8fafc" rx="12" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#dbe1e8" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#dbe1e8" strokeWidth="1" />
        <path d={pathFrom(actualPoints)} fill="none" stroke="var(--teal)" strokeWidth="3" />
        <path d={pathFrom(projectedPoints)} fill="none" stroke="var(--orange)" strokeWidth="3" strokeDasharray="6 6" />
        {actualPoints.map((p, i) => (
          <circle key={`a-${i}`} cx={toX(p.x)} cy={toY(p.y)} r="3.5" fill="var(--teal)" />
        ))}
      </svg>
      <div style={{ display: "flex", gap: 16, marginTop: 10, color: "var(--muted)", fontSize: 13 }}>
        <span>Actual weight</span>
        <span>Projected trend (next 16 weeks)</span>
      </div>
    </div>
  )
}

function AdherenceBars({ data }) {
  const width = 760
  const height = 260
  const padding = 32
  const maxValue = Math.max(1, ...data.map((d) => Math.max(d.workouts, d.weighIns)))

  if (!data.length) {
    return (
      <div style={{ background: "white", borderRadius: 16, padding: 20, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 12px", color: "var(--blue)" }}>Adherence Snapshot (Last 4 Weeks)</h3>
        <div style={{ background: "#f8fafc", borderRadius: 12, padding: 22, color: "var(--muted)", fontSize: 14 }}>
          No activity logged yet.
        </div>
      </div>
    )
  }

  const chartBottom = height - 44
  const chartTop = padding
  const chartHeight = chartBottom - chartTop
  const innerWidth = width - padding * 2
  const step = innerWidth / data.length
  const barW = Math.min(24, step * 0.22)

  return (
    <div style={{ background: "white", borderRadius: 16, padding: 20, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
      <h3 style={{ margin: "0 0 12px", color: "var(--blue)" }}>Adherence Snapshot (Last 4 Weeks)</h3>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto" }}>
        <rect x="0" y="0" width={width} height={height} fill="#f8fafc" rx="12" />
        <line x1={padding} y1={chartBottom} x2={width - padding} y2={chartBottom} stroke="#dbe1e8" strokeWidth="1" />
        <line x1={padding} y1={chartTop} x2={padding} y2={chartBottom} stroke="#dbe1e8" strokeWidth="1" />
        {data.map((d, idx) => {
          const centerX = padding + step * idx + step / 2
          const h1 = (d.workouts / maxValue) * chartHeight
          const h2 = (d.weighIns / maxValue) * chartHeight

          return (
            <g key={d.label}>
              <rect x={centerX - barW - 4} y={chartBottom - h1} width={barW} height={h1} fill="var(--blue)" rx="4" />
              <rect x={centerX + 4} y={chartBottom - h2} width={barW} height={h2} fill="var(--orange)" rx="4" />
              <text x={centerX} y={height - 14} textAnchor="middle" fontSize="12" fill="var(--muted)">{d.label}</text>
            </g>
          )
        })}
      </svg>
      <div style={{ display: "flex", gap: 16, marginTop: 10, color: "var(--muted)", fontSize: 13 }}>
        <span>Workouts logged</span>
        <span>Weight check-ins</span>
      </div>
    </div>
  )
}

export default function ResultPage({ navigate, logout, params, user }) {
  const [planInput, setPlanInput] = useState(params || null)
  const [weightHistory, setWeightHistory] = useState([])
  const [workoutHistory, setWorkoutHistory] = useState([])

  useEffect(() => {
    const hydrateFromProfile = async () => {
      if (params) {
        setPlanInput(params)
        return
      }

      if (!user?.id) return

      const profile = await getUserProfile(user.id)
      if (!profile) return

      const dbGoalToFormGoal = {
        "weight-loss": "Lose Weight",
        "muscle-gain": "Gain Muscle",
        maintain: "Stay Fit",
      }

      setPlanInput({
        height: profile.height ? String(profile.height) : "",
        weight: profile.weight ? String(profile.weight) : "",
        age: profile.age ? String(profile.age) : "",
        goal: dbGoalToFormGoal[profile.fitness_goal] || "Not Selected",
      })
    }

    hydrateFromProfile()
  }, [params, user?.id])

  useEffect(() => {
    const hydrateAnalytics = async () => {
      if (!user?.id) return

      const [weights, workouts] = await Promise.all([
        getWeightHistory(user.id, 180),
        getWorkoutHistory(user.id, 56),
      ])

      setWeightHistory(weights || [])
      setWorkoutHistory(workouts || [])
    }

    hydrateAnalytics()
  }, [user?.id])

  let bmi = null, status = "", plan = ""

  if (planInput) {
    const h = parseFloat(planInput.height)
    const w = parseFloat(planInput.weight)
    if (!isNaN(h) && !isNaN(w)) {
      bmi = (w / ((h / 100) ** 2)).toFixed(1)
      if (bmi < 18.5) { status = "Underweight"; plan = "Muscle Gain Program" }
      else if (bmi < 25) { status = "Normal Weight"; plan = "Maintenance Plan" }
      else if (bmi < 30) { status = "Overweight"; plan = "Fat Loss Program" }
      else { status = "Obese"; plan = "Intensive Fat Loss Program" }
    }
  }

  const timeline = estimateGoalTimeline({
    goal: planInput?.goal,
    heightCm: planInput?.height,
    currentWeightKg: planInput?.weight,
  })
  const healthyRange = healthyWeightRangeForHeight(planInput?.height)
  const projection = buildProjectionSeries({
    currentWeightKg: planInput?.weight,
    timeline,
    weeks: 16,
  })
  const adherence = buildWeeklyAdherence({
    workouts: workoutHistory,
    weights: weightHistory,
  })

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="plan" />
      <div style={{ maxWidth: 1200, margin: "40px auto", padding: "0 40px" }}>
        <div style={{ background: "white", borderRadius: 16, padding: 40, boxShadow: "0 6px 20px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <h1 style={{ color: "var(--blue)", margin: 0 }}>My Fitness Roadmap</h1>
            <button className="btn" type="button" onClick={() => navigate("plan", { edit: true })} style={{ padding: "10px 20px" }}>
              Change Plan
            </button>
          </div>
          <p style={{ color: "var(--muted)" }}>Your personalised health journey</p>

          <div style={{ background: "white", borderRadius: 16, padding: 40, boxShadow: "0 6px 20px rgba(0,0,0,0.06)", marginTop: 24 }}>
            <h2 style={{ color: "var(--blue)" }}>Health Summary</h2>
            <p><strong>Goal:</strong> {planInput?.goal || "Not Selected"}</p>
            <p><strong>BMI:</strong> {bmi ?? "—"}</p>
            <p><strong>Status:</strong> {status || "—"}</p>
            <p><strong>Recommended Plan:</strong> {plan || "—"}</p>
            <p style={{ marginTop: 15 }}>
              {timeline.title}: {timeline.etaLabel}
            </p>
            {healthyRange && (
              <p style={{ color: "var(--muted)", marginTop: 8 }}>
                Healthy weight range: {healthyRange.min.toFixed(1)} to {healthyRange.max.toFixed(1)} kg
              </p>
            )}
          </div>

          <h2 style={{ marginTop: 40, color: "var(--blue)" }}>Plan Analytics</h2>
          <div style={{ display: "grid", gap: 18 }}>
            <WeightProjectionChart actualWeights={weightHistory} projectedWeights={projection} />
            <AdherenceBars data={adherence} />
            <div style={{ background: "#f8fafc", borderRadius: 14, padding: 16 }}>
              <p style={{ margin: "0 0 8px", color: "var(--blue)", fontWeight: 700 }}>Milestones</p>
              {timeline.milestones.length ? timeline.milestones.map((m) => (
                <p key={m.label} style={{ margin: "6px 0", color: "var(--muted)" }}>
                  {m.label}: {m.eta}
                </p>
              )) : <p style={{ margin: 0, color: "var(--muted)" }}>Save your height and weight to unlock timeline milestones.</p>}
            </div>
          </div>

          <button className="btn" onClick={() => navigate("dashboard")} style={{ marginTop: 20 }}>
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
