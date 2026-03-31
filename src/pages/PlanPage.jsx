import { useEffect, useState } from "react"
import Topbar from "./Topbar"
import { saveUserProfile, seedInitialWeightHistory } from "../../lib/databaseOperations"
import { getUserProfile } from "../../lib/databaseOperations"

export default function PlanPage({ navigate, logout, user, params }) {
  const [form, setForm] = useState({ height: "", weight: "", age: "", goal: "Lose Weight" })
  const [initialForm, setInitialForm] = useState({ height: "", weight: "", age: "", goal: "Lose Weight" })
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [hasSavedPlan, setHasSavedPlan] = useState(false)
  const [isEditing, setIsEditing] = useState(true)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const loadSavedPlan = async () => {
      if (!user?.id) {
        setLoadingProfile(false)
        return
      }

      try {
        const profile = await getUserProfile(user.id)
        if (!profile) {
          setLoadingProfile(false)
          return
        }

        const dbGoalToFormGoal = {
          "weight-loss": "Lose Weight",
          "muscle-gain": "Gain Muscle",
          maintain: "Stay Fit",
        }

        const hydratedForm = {
          height: profile.height ? String(profile.height) : "",
          weight: profile.weight ? String(profile.weight) : "",
          age: profile.age ? String(profile.age) : "",
          goal: dbGoalToFormGoal[profile.fitness_goal] || "Lose Weight",
        }

        const hasAnyPlanValue = Boolean(
          hydratedForm.height || hydratedForm.weight || hydratedForm.age
        )
        const shouldEdit = params?.edit === true || !hasAnyPlanValue

        setForm(hydratedForm)
        setInitialForm(hydratedForm)
        setHasSavedPlan(hasAnyPlanValue)
        setIsEditing(shouldEdit)

        // If a saved plan exists, open roadmap directly unless user explicitly asked to edit.
        if (hasAnyPlanValue && !shouldEdit) {
          navigate("result", hydratedForm)
          return
        }
      } catch (error) {
        console.error("Failed to load saved plan:", error)
        setMessage("Could not load your saved plan right now.")
      } finally {
        setLoadingProfile(false)
      }
    }

    loadSavedPlan()
  }, [user?.id, params?.edit, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()

    const parsedHeight = Number(form.height)
    const parsedWeight = Number(form.weight)
    const parsedAge = Number(form.age)

    if (!Number.isFinite(parsedHeight) || parsedHeight <= 0 || !Number.isFinite(parsedWeight) || parsedWeight <= 0 || !Number.isFinite(parsedAge) || parsedAge <= 0) {
      setMessage("Please enter valid positive values for height, weight, and age.")
      return
    }

    setSubmitting(true)
    setMessage("")

    if (user?.id) {
      const goalMap = {
        "Lose Weight": "weight-loss",
        "Gain Muscle": "muscle-gain",
        "Stay Fit": "maintain",
      }

      try {
        await saveUserProfile(user.id, {
          name: user.user_metadata?.name || user.email?.split("@")[0] || "User",
          age: form.age,
          gender: user.user_metadata?.gender || "not-specified",
          height: form.height,
          weight: form.weight,
          fitnessGoal: goalMap[form.goal] || "",
        })

        await seedInitialWeightHistory(user.id, form.weight, "Initial weight from My Plan")

        setInitialForm(form)
        setHasSavedPlan(true)
        setIsEditing(false)
        setMessage("Plan saved successfully.")
      } catch (error) {
        console.error("Failed to persist My Plan inputs:", error)
        setMessage(error.message || "Could not save your plan. Please try again.")
        setSubmitting(false)
        return
      }
    }

    setSubmitting(false)
    navigate("result", form)
  }

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="plan" />
      <div style={{ maxWidth: 1200, margin: "40px auto", padding: "0 40px" }}>
        <div style={{ background: "white", borderRadius: 16, padding: 40, boxShadow: "0 6px 20px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <h1 style={{ color: "var(--blue)", margin: 0 }}>My Plan</h1>
            {hasSavedPlan && !isEditing && (
              <button
                className="btn"
                type="button"
                onClick={() => setIsEditing(true)}
                style={{ padding: "10px 20px" }}
              >
                Change Plan
              </button>
            )}
          </div>
          <p style={{ color: "var(--muted)" }}>Your personal fitness and nutrition roadmap</p>

          {message && (
            <div style={{
              background: message.toLowerCase().includes("could not") || message.toLowerCase().includes("please") ? "#ffebee" : "#e8f5e9",
              color: message.toLowerCase().includes("could not") || message.toLowerCase().includes("please") ? "#c62828" : "#2e7d32",
              padding: 12,
              borderRadius: 8,
              marginTop: 12,
              fontSize: 14,
            }}>
              {message}
            </div>
          )}

          <div style={{ background: "white", borderRadius: 16, padding: 40, boxShadow: "0 6px 20px rgba(0,0,0,0.06)", marginTop: 24 }}>
            <h2 style={{ color: "var(--blue)" }}>{hasSavedPlan && !isEditing ? "Your Saved Plan" : "Enter your details"}</h2>

            {loadingProfile ? (
              <p style={{ color: "var(--muted)" }}>Loading your saved plan...</p>
            ) : hasSavedPlan && !isEditing ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
                  <div style={{ background: "#f6f8fa", padding: 16, borderRadius: 12 }}>
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>Height</div>
                    <div style={{ color: "var(--blue)", fontWeight: 700, fontSize: 20 }}>{form.height} cm</div>
                  </div>
                  <div style={{ background: "#f6f8fa", padding: 16, borderRadius: 12 }}>
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>Weight</div>
                    <div style={{ color: "var(--blue)", fontWeight: 700, fontSize: 20 }}>{form.weight} kg</div>
                  </div>
                  <div style={{ background: "#f6f8fa", padding: 16, borderRadius: 12 }}>
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>Age</div>
                    <div style={{ color: "var(--blue)", fontWeight: 700, fontSize: 20 }}>{form.age}</div>
                  </div>
                  <div style={{ background: "#f6f8fa", padding: 16, borderRadius: 12 }}>
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>Goal</div>
                    <div style={{ color: "var(--blue)", fontWeight: 700, fontSize: 20 }}>{form.goal}</div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <button type="button" className="btn" onClick={() => navigate("result", form)}>
                    View My Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    style={{
                      background: "transparent",
                      color: "var(--muted)",
                      padding: "12px 20px",
                      borderRadius: 999,
                      border: "1px solid #d0d7de",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontFamily: "inherit",
                    }}
                  >
                    Change Plan
                  </button>
                </div>
              </>
            ) : (
            <form onSubmit={handleSubmit}>
              {[
                { label: "Height (cm)", key: "height", type: "number" },
                { label: "Weight (kg)", key: "weight", type: "number" },
                { label: "Age", key: "age", type: "number" },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label style={{ display: "block", marginBottom: 6, fontWeight: 600, color: "var(--blue)" }}>{label}</label>
                  <input type={type} value={form[key]}
                    disabled={!isEditing}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    style={{ width: "100%", padding: 14, borderRadius: 10, border: "1px solid #ddd", marginBottom: 20, fontFamily: "inherit", fontSize: 14, background: !isEditing ? "#f6f8fa" : "white" }} />
                </div>
              ))}
              <label style={{ display: "block", marginBottom: 6, fontWeight: 600, color: "var(--blue)" }}>Goal</label>
              <select value={form.goal}
                disabled={!isEditing}
                onChange={e => setForm(f => ({ ...f, goal: e.target.value }))}
                style={{ width: "100%", padding: 14, borderRadius: 10, border: "1px solid #ddd", marginBottom: 20, fontFamily: "inherit", fontSize: 14, background: !isEditing ? "#f6f8fa" : "white" }}>
                <option>Lose Weight</option>
                <option>Gain Muscle</option>
                <option>Stay Fit</option>
              </select>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? "Saving..." : hasSavedPlan ? "Save Changes" : "Generate My Plan"}
                </button>
                {hasSavedPlan && isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setForm(initialForm)
                      setIsEditing(false)
                      setMessage("")
                    }}
                    style={{
                      background: "transparent",
                      color: "var(--muted)",
                      padding: "12px 20px",
                      borderRadius: 999,
                      border: "1px solid #d0d7de",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontFamily: "inherit",
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
