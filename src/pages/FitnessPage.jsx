import { useState, useEffect, useRef } from "react"
import Topbar from "./Topbar"
import { getUserProfile, getWeightHistory, getWorkoutHistory } from "../../lib/databaseOperations"
import {
  generateTodaysExercises,
  calculateProgressMetrics,
  calculateWorkoutStreak,
  getGoalDisplayName
} from "../../lib/goalEngine"

const EXERCISE_DB_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"
const MUSCLE_GROUPS = ["abdominals", "abductors", "adductors", "biceps", "calves", "chest", "forearms", "glutes", "hamstrings", "lats", "lower_back", "middle_back", "neck", "quadriceps", "shoulders", "traps", "triceps"]
const CATEGORY_TABS = ["All", "strength", "cardio", "stretching", "plyometrics", "powerlifting", "olympic_weightlifting"]
const DAY_OPTIONS = [
  { value: "today", label: "Today (Real)" },
  { value: "1", label: "Monday" },
  { value: "2", label: "Tuesday" },
  { value: "3", label: "Wednesday" },
  { value: "4", label: "Thursday" },
  { value: "5", label: "Friday" },
  { value: "6", label: "Saturday" },
  { value: "0", label: "Sunday" },
]

function DifficultyBadge({ level }) {
  const colors = {
    beginner: { bg: "rgba(160, 195, 130, 0.18)", color: "var(--teal)" },
    intermediate: { bg: "rgba(250, 200, 70, 0.2)", color: "var(--orange)" },
    expert: { bg: "rgba(255, 125, 45, 0.16)", color: "var(--blue)" },
  }
  const style = colors[level] || { bg: "var(--bg)", color: "var(--muted)" }
  return <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: style.bg, color: style.color, textTransform: "capitalize", display: "inline-block" }}>{level}</span>
}

function ExerciseModal({ exercise, onClose }) {
  if (!exercise) return null
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "white", borderRadius: 20, padding: 36, maxWidth: 560, width: "100%", maxHeight: "80vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, color: "var(--blue)", textTransform: "capitalize" }}>{exercise.name?.replace(/_/g, " ")}</h2>
            <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <DifficultyBadge level={exercise.level} />
              <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: "rgba(95, 155, 140, 0.14)", color: "var(--blue)", textTransform: "capitalize" }}>{exercise.category}</span>
              {exercise.prescribedSets && <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: "rgba(255, 125, 45, 0.16)", color: "var(--orange)" }}>{exercise.prescribedSets} × {exercise.prescribedReps}</span>}
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "var(--muted)", lineHeight: 1 }}>×</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <div style={{ background: "var(--bg)", borderRadius: 12, padding: 16 }}>
            <p style={{ margin: "0 0 4px", fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase" }}>Primary Muscle</p>
            <p style={{ margin: 0, fontWeight: 600, color: "var(--teal)", textTransform: "capitalize" }}>{exercise.primaryMuscles?.join(", ") || "—"}</p>
          </div>
          <div style={{ background: "var(--bg)", borderRadius: 12, padding: 16 }}>
            <p style={{ margin: "0 0 4px", fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase" }}>Equipment</p>
            <p style={{ margin: 0, fontWeight: 600, color: "var(--orange)", textTransform: "capitalize" }}>{exercise.equipment || "Bodyweight"}</p>
          </div>
        </div>
        {exercise.prescribedReps && (
          <div style={{ background: "var(--bg)", borderRadius: 12, padding: 16, marginBottom: 20 }}>
            <p style={{ margin: "0 0 8px", fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase" }}>Today's Prescription</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div><p style={{ margin: 0, fontSize: 14, color: "var(--blue)", fontWeight: 700 }}>{exercise.prescribedSets} Sets</p><p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>Recommended volume</p></div>
              <div><p style={{ margin: 0, fontSize: 14, color: "var(--teal)", fontWeight: 700 }}>{exercise.prescribedReps} Reps</p><p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>Per set target</p></div>
              <div><p style={{ margin: 0, fontSize: 14, color: "var(--orange)", fontWeight: 700 }}>{exercise.restSeconds}s</p><p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>Rest between sets</p></div>
              <div><p style={{ margin: 0, fontSize: 14, color: "var(--orange)", fontWeight: 700 }}>{exercise.estimatedCaloriesPerSet} cal</p><p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>Per set burn</p></div>
            </div>
          </div>
        )}
        {exercise.secondaryMuscles?.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <p style={{ margin: "0 0 6px", fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>Secondary Muscles</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {exercise.secondaryMuscles.map(m => <span key={m} style={{ padding: "4px 12px", borderRadius: 20, background: "var(--bg)", fontSize: 13, textTransform: "capitalize" }}>{m}</span>)}
            </div>
          </div>
        )}
        {exercise.instructions?.length > 0 && (
          <div>
            <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>Instructions</p>
            <ol style={{ margin: 0, paddingLeft: 20 }}>{exercise.instructions.map((step, i) => <li key={i} style={{ marginBottom: 8, fontSize: 14, lineHeight: 1.6, color: "var(--text)" }}>{step}</li>)}</ol>
          </div>
        )}
      </div>
    </div>
  )
}

export default function FitnessPage({ navigate, logout, user }) {
  const [profile, setProfile] = useState(null)
  const [progressMetrics, setProgressMetrics] = useState(null)
  const [workoutStreak, setWorkoutStreak] = useState(0)
  const [todayWorkout, setTodayWorkout] = useState(null)
  const [todayMetadata, setTodayMetadata] = useState(null)
  const [allExercises, setAllExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState("")
  const [selectedMuscle, setSelectedMuscle] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedModal, setSelectedModal] = useState(null)
  const [page, setPage] = useState(0)
  const [checked, setChecked] = useState({})
  const [simulatedDay, setSimulatedDay] = useState("today")

  // Use a ref to track whether this is the initial mount so we never
  // re-trigger the full fetch just because the parent passed a new user object.
  const hasFetched = useRef(false)
  const currentUserId = useRef(null)

  const PAGE_SIZE = 12

  useEffect(() => {
    // Only re-fetch if the user ID actually changed (e.g. different account)
    // This prevents the loop caused by onAuthStateChange firing with a new
    // user object reference even though the same person is still logged in.
    if (!user?.id) return
    if (hasFetched.current && currentUserId.current === user.id) return

    hasFetched.current = true
    currentUserId.current = user.id

    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)

        const res = await fetch(EXERCISE_DB_URL)
        if (!res.ok) throw new Error(`Failed to fetch exercises: ${res.status}`)
        const data = await res.json()
        if (!Array.isArray(data)) throw new Error("Invalid exercises data format")
        setAllExercises(data)

        const userProfile = await getUserProfile(user.id)
        setProfile(userProfile)

        if (userProfile) {
          const weightHistory = await getWeightHistory(user.id, 90)
          const metrics = calculateProgressMetrics(userProfile, weightHistory)
          setProgressMetrics(metrics)

          const workouts = await getWorkoutHistory(user.id, 30)
          const streak = calculateWorkoutStreak(workouts)
          setWorkoutStreak(streak)
        }
      } catch (err) {
        console.error("FitnessPage error:", err)
        setError(err.message || "An error occurred loading the fitness page")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user?.id])

  // Generate today's workout once all data is ready
  useEffect(() => {
    if (!profile || !progressMetrics || allExercises.length === 0) return

    try {
      const workoutDate = (() => {
        if (simulatedDay === "today") return new Date()
        const targetDay = Number(simulatedDay)
        const d = new Date()
        const offset = targetDay - d.getDay()
        d.setDate(d.getDate() + offset)
        return d
      })()

      const workout = generateTodaysExercises(
        allExercises,
        profile.fitness_goal || "maintain",
        progressMetrics,
        workoutStreak,
        workoutDate
      )
      if (!workout || !Array.isArray(workout.exercises)) {
        throw new Error("Invalid workout generation result")
      }
      setTodayWorkout(workout.exercises)
      setTodayMetadata({
        split: workout.split,
        dayName: workout.dayName,
        intensity: workout.intensity || "beginner",
        totalVolume: workout.totalVolume,
        estimatedCalories: workout.estimatedCalories,
        progressPercent: Number.isFinite(workout.progressPercent) ? workout.progressPercent : 0,
        notes: workout.notes,
        isRestDay: Boolean(workout.isRestDay)
      })
      setChecked({})
    } catch (err) {
      console.error("FitnessPage: Failed to generate workout:", err)
      setError("Could not generate today's workout: " + err.message)
    }
  }, [profile, progressMetrics, allExercises, workoutStreak, simulatedDay])

  const toggleExercise = (i) => setChecked(c => ({ ...c, [i]: !c[i] }))
  const completedCount = Object.values(checked).filter(Boolean).length
  const pct = todayWorkout?.length > 0 ? Math.round((completedCount / todayWorkout.length) * 100) : 0
  const caloriesBurned = todayWorkout?.reduce((sum, ex, i) => {
    if (!checked[i]) return sum
    return sum + (ex.prescribedSets * ex.estimatedCaloriesPerSet)
  }, 0) || 0

  const filtered = allExercises.filter(ex => {
    const matchSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase()) || ex.primaryMuscles?.some(m => m.includes(search.toLowerCase()))
    const matchMuscle = !selectedMuscle || ex.primaryMuscles?.includes(selectedMuscle)
    const matchCategory = selectedCategory === "All" || ex.category === selectedCategory
    return matchSearch && matchMuscle && matchCategory
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)

  const handleSearch = (val) => { setSearch(val); setPage(0) }
  const handleMuscle = (val) => { setSelectedMuscle(val); setPage(0) }
  const handleCategory = (val) => { setSelectedCategory(val); setPage(0) }

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="fitness" />
      <div style={{ padding: 40, maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h1 style={{ color: "var(--blue)", margin: 0 }}>Fitness Centre</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <label htmlFor="simulated-day" style={{ fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>
              Simulate Day:
            </label>
            <select
              id="simulated-day"
              value={simulatedDay}
              onChange={(e) => setSimulatedDay(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: 10,
                border: "1px solid #ddd",
                background: "white",
                fontFamily: "inherit",
                fontSize: 13,
                color: "var(--text)",
                cursor: "pointer"
              }}
            >
              {DAY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div style={{ background: "#ffe8e8", border: "1px solid #ffcccc", borderRadius: 12, padding: 20, marginBottom: 30, color: "#cc0000" }}>
            <p style={{ margin: "0 0 10px", fontWeight: 600 }}>⚠️ Error</p>
            <p style={{ margin: 0, fontSize: 14 }}>{error}</p>
            <button onClick={() => setError(null)} style={{ marginTop: 10, background: "#cc0000", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>Dismiss</button>
          </div>
        )}

        {loading && (
          <div style={{ background: "white", padding: 60, borderRadius: 18, textAlign: "center", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            <p style={{ color: "var(--muted)", fontSize: 18 }}>⏳ Loading your personalized workout...</p>
          </div>
        )}

        {!loading && !error && !profile && (
          <div style={{ background: "white", padding: 60, borderRadius: 18, textAlign: "center", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            <p style={{ color: "var(--muted)", fontSize: 16 }}>📋 Please complete your profile first to get personalized workouts</p>
            <button onClick={() => navigate("profile")} style={{ marginTop: 20, background: "var(--blue)", color: "white", border: "none", padding: "10px 20px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>Go to Profile</button>
          </div>
        )}

        {!loading && !error && profile && todayMetadata && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginTop: 30, marginBottom: 30 }}>
              <div style={{ background: "linear-gradient(135deg, var(--blue) 0%, var(--teal) 100%)", color: "white", padding: 20, borderRadius: 14, boxShadow: "0 4px 16px rgba(35,60,75,0.18)" }}>
                <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, textTransform: "uppercase", opacity: 0.9 }}>Goal</p>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{getGoalDisplayName(profile.fitness_goal)}</p>
              </div>
              <div style={{ background: "linear-gradient(135deg, var(--orange) 0%, #f5a24d 100%)", color: "white", padding: 20, borderRadius: 14, boxShadow: "0 4px 16px rgba(255,125,45,0.22)" }}>
                <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, textTransform: "uppercase", opacity: 0.9 }}>Progress</p>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{(todayMetadata.progressPercent ?? 0).toFixed(0)}% → Goal</p>
              </div>
              <div style={{ background: "linear-gradient(135deg, var(--teal) 0%, var(--green) 100%)", color: "white", padding: 20, borderRadius: 14, boxShadow: "0 4px 16px rgba(95,155,140,0.22)" }}>
                <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, textTransform: "uppercase", opacity: 0.9 }}>Intensity</p>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700, textTransform: "capitalize" }}>{todayMetadata.intensity}</p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 30 }}>
              <div style={{ background: "white", padding: 30, borderRadius: 18, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
                <h2 style={{ color: "var(--blue)", marginBottom: 20 }}>Today's Workout</h2>
                {todayMetadata?.isRestDay ? (
                  <div style={{ padding: 30, textAlign: "center", background: "var(--bg)", borderRadius: 14 }}>
                    <p style={{ fontSize: 48, margin: "0 0 10px" }}>🧘</p>
                    <p style={{ color: "var(--blue)", fontWeight: 600, fontSize: 16, margin: "0 0 6px" }}>Rest Day</p>
                    <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>Focus on recovery, stretching, and meal prep!</p>
                  </div>
                ) : todayWorkout && todayWorkout.length > 0 ? (
                  <>
                    {todayWorkout.map((ex, i) => (
                      <div key={i} onClick={() => setSelectedModal(ex)} style={{ margin: "14px 0", padding: 14, background: "var(--bg)", borderRadius: 12, cursor: "pointer", border: "1.5px solid transparent", transition: "all 0.2s", display: "flex", alignItems: "flex-start", gap: 12 }} onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--teal)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)" }} onMouseLeave={e => { e.currentTarget.style.borderColor = "transparent"; e.currentTarget.style.boxShadow = "none" }}>
                        <input type="checkbox" checked={!!checked[i]} onChange={(e) => { e.stopPropagation(); toggleExercise(i) }} style={{ width: 20, height: 20, cursor: "pointer", accentColor: "var(--teal)", marginTop: 2, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: 16, fontWeight: 600, textDecoration: checked[i] ? "line-through" : "none", color: checked[i] ? "var(--muted)" : "var(--text)", textTransform: "capitalize", display: "block" }}>{ex.name.replace(/_/g, " ")}</span>
                          <div style={{ display: "flex", gap: 12, marginTop: 6, flexWrap: "wrap" }}>
                            <span style={{ fontSize: 12, color: "var(--orange)", fontWeight: 600 }}>{ex.prescribedSets} × {ex.prescribedReps}</span>
                            <span style={{ fontSize: 12, color: "var(--teal)" }}>Rest: {ex.restSeconds}s</span>
                            <span style={{ fontSize: 12, color: "var(--orange)", fontWeight: 500 }}>~{ex.estimatedCaloriesPerSet * ex.prescribedSets} cal</span>
                          </div>
                          <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "capitalize", marginTop: 4, display: "block" }}>💪 {ex.primaryMuscles?.[0]} • {ex.category}</span>
                        </div>
                      </div>
                    ))}
                    {todayWorkout[0]?.progressTip && (
                      <div style={{ marginTop: 16, padding: 12, background: "rgba(250, 200, 70, 0.2)", borderRadius: 10, borderLeft: "4px solid var(--yellow)" }}>
                        <p style={{ margin: 0, fontSize: 13, color: "var(--blue)" }}>{todayWorkout[0].progressTip}</p>
                      </div>
                    )}
                    <div style={{ marginTop: 20, paddingTop: 15, borderTop: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 600, color: "var(--teal)", fontSize: 16 }}>{pct}% completed</span>
                    </div>
                  </>
                ) : (
                  <p style={{ color: "var(--muted)", textAlign: "center", padding: 30 }}>No suitable exercises found for your level. Building database...</p>
                )}
              </div>

              <div style={{ background: "white", padding: 30, borderRadius: 18, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
                <h2 style={{ color: "var(--blue)", marginBottom: 20 }}>Workout Stats</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ background: "var(--bg)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 36, color: "var(--orange)" }}>local_fire_department</span>
                    <div><p style={{ margin: 0, fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>CALORIES BURNED</p><p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--orange)" }}>{caloriesBurned} <span style={{ fontSize: 14, fontWeight: 400 }}>kcal</span></p></div>
                  </div>
                  <div style={{ background: "var(--bg)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 36, color: "var(--teal)" }}>task_alt</span>
                    <div><p style={{ margin: 0, fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>EXERCISES DONE</p><p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--teal)" }}>{completedCount} <span style={{ fontSize: 14, fontWeight: 400 }}>/ {todayWorkout?.length || 0}</span></p></div>
                  </div>
                  <div style={{ background: "var(--bg)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 36, color: "var(--blue)" }}>fitness_center</span>
                    <div><p style={{ margin: 0, fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>LIBRARY SIZE</p><p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--blue)" }}>{allExercises.length} <span style={{ fontSize: 14, fontWeight: 400 }}>exercises</span></p></div>
                  </div>
                  {todayMetadata && (
                    <div style={{ background: "var(--bg)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 36, color: "var(--green)" }}>trending_up</span>
                      <div><p style={{ margin: 0, fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>TOTAL VOLUME</p><p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--green)" }}>{todayMetadata.totalVolume} <span style={{ fontSize: 14, fontWeight: 400 }}>reps</span></p></div>
                    </div>
                  )}
                  {workoutStreak > 0 && (
                    <div style={{ background: "var(--bg)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 36, color: "var(--orange)" }}>local_flame</span>
                      <div><p style={{ margin: 0, fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>WORKOUT STREAK</p><p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--orange)" }}>{workoutStreak} <span style={{ fontSize: 14, fontWeight: 400 }}>days</span></p></div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div style={{ background: "white", padding: 30, borderRadius: 18, marginTop: 30, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
              <h2 style={{ color: "var(--blue)", marginBottom: 6 }}>Exercise Library</h2>
              <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 20 }}>{filtered.length} exercises found — powered by Free Exercise DB</p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
                <input type="text" placeholder="🔍 Search exercises..." value={search} onChange={e => handleSearch(e.target.value)} style={{ flex: "1 1 220px", padding: "10px 16px", borderRadius: 12, border: "1.5px solid #e0e0e0", fontSize: 15, fontFamily: "inherit", outline: "none", color: "var(--text)" }} />
                <select value={selectedMuscle} onChange={e => handleMuscle(e.target.value)} style={{ padding: "10px 14px", borderRadius: 12, border: "1.5px solid #e0e0e0", fontSize: 14, fontFamily: "inherit", cursor: "pointer", color: "var(--text)", background: "white" }}>
                  <option value="">All Muscles</option>
                  {MUSCLE_GROUPS.map(m => <option key={m} value={m}>{m.replace(/_/g, " ")}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
                {CATEGORY_TABS.map(cat => (
                  <button key={cat} onClick={() => handleCategory(cat)} style={{ padding: "7px 16px", borderRadius: 20, border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13, transition: "all 0.2s", background: selectedCategory === cat ? "var(--blue)" : "var(--bg)", color: selectedCategory === cat ? "white" : "var(--muted)", textTransform: "capitalize" }}>
                    {cat}
                  </button>
                ))}
              </div>
              {paginated.length === 0 ? (
                <p style={{ color: "var(--muted)", textAlign: "center", padding: 30 }}>No exercises match your filters.</p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 18 }}>
                  {paginated.map((ex, i) => (
                    <div key={i} onClick={() => setSelectedModal(ex)} style={{ background: "var(--bg)", borderRadius: 14, padding: 20, cursor: "pointer", transition: "all 0.2s", border: "1.5px solid transparent" }} onMouseEnter={e => { e.currentTarget.style.border = "1.5px solid var(--teal)"; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)" }} onMouseLeave={e => { e.currentTarget.style.border = "1.5px solid transparent"; e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none" }}>
                      <p style={{ margin: "0 0 8px", fontWeight: 700, fontSize: 15, color: "var(--blue)", textTransform: "capitalize", lineHeight: 1.3 }}>{ex.name.replace(/_/g, " ")}</p>
                      <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--teal)", textTransform: "capitalize" }}>💪 {ex.primaryMuscles?.[0] || "—"}</p>
                      <div style={{ display: "flex", gap: 6, justifyContent: "space-between", alignItems: "center" }}>
                        <DifficultyBadge level={ex.level} />
                        <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "capitalize" }}>{ex.equipment || "bodyweight"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {totalPages > 1 && (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 30 }}>
                  <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} style={{ padding: "8px 18px", borderRadius: 10, border: "1.5px solid #ddd", background: "white", cursor: page === 0 ? "not-allowed" : "pointer", fontFamily: "inherit", fontWeight: 600, opacity: page === 0 ? 0.4 : 1 }}>← Prev</button>
                  <span style={{ color: "var(--muted)", fontSize: 14 }}>Page {page + 1} of {totalPages}</span>
                  <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1} style={{ padding: "8px 18px", borderRadius: 10, border: "1.5px solid #ddd", background: "white", cursor: page === totalPages - 1 ? "not-allowed" : "pointer", fontFamily: "inherit", fontWeight: 600, opacity: page === totalPages - 1 ? 0.4 : 1 }}>Next →</button>
                </div>
              )}
            </div>

            <div style={{ background: "white", padding: 30, borderRadius: 18, marginTop: 30, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
              <h2 style={{ color: "var(--blue)", marginBottom: 20 }}>Periodized Weekly Plan</h2>
              <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 20 }}>This structured split ensures balanced training throughout the week. Exercises vary daily while staying aligned with your goal.</p>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>{["Day", "Split", "Focus", "Intensity Tier"].map(h => <th key={h} style={{ background: "var(--teal)", color: "white", fontWeight: 600, padding: 14, textAlign: "left", fontSize: 14 }}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {[["Sun", "Rest", "Recovery & Stretching", "—"], ["Mon", "Upper", "Chest, Back, Shoulders", "Goal-based"], ["Tue", "Lower", "Legs, Glutes, Hamstrings", "Goal-based"], ["Wed", "Push", "Chest, Shoulders, Triceps", "Goal-based"], ["Thu", "Pull", "Back, Biceps, Lats", "Goal-based"], ["Fri", "Legs", "Quads, Hamstrings, Calves", "Goal-based"], ["Sat", "Full Body", "All major muscle groups", "Goal-based"]].map(([day, split, focus, intensity]) => (
                    <tr key={day}>
                      <td style={{ padding: 14, borderBottom: "1px solid #eee", fontWeight: 600 }}>{day}</td>
                      <td style={{ padding: 14, borderBottom: "1px solid #eee", color: "var(--teal)", fontWeight: 500 }}>{split}</td>
                      <td style={{ padding: 14, borderBottom: "1px solid #eee", color: "var(--muted)" }}>{focus}</td>
                      <td style={{ padding: 14, borderBottom: "1px solid #eee", fontSize: 12, color: "var(--muted)" }}>{intensity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
      <ExerciseModal exercise={selectedModal} onClose={() => setSelectedModal(null)} />
    </div>
  )
}