import { useState, useEffect } from "react"
import { supabase } from "../../lib/supabase"
import { getUserProfile, saveUserProfile, seedInitialWeightHistory } from "../../lib/databaseOperations"
import Topbar from "./Topbar"

export default function ProfilePage({ navigate, user, logout }) {
  const [profile, setProfile] = useState({
    name: user?.user_metadata?.name || "",
    email: user?.email || "",
    age: user?.user_metadata?.age || "",
    gender: user?.user_metadata?.gender || "not-specified",
    height: user?.user_metadata?.height || "",
    weight: user?.user_metadata?.weight || "",
    fitnessGoal: user?.user_metadata?.fitnessGoal || "",
  })
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")


  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return
      const dbProfile = await getUserProfile(user.id)
      if (dbProfile) {
        setProfile(prev => ({
          ...prev,
          name: dbProfile.name || prev.name,
          age: dbProfile.age || prev.age,
          gender: dbProfile.gender || prev.gender,
          height: dbProfile.height || prev.height,
          weight: dbProfile.weight || prev.weight,
          fitnessGoal: dbProfile.fitness_goal || prev.fitnessGoal,
        }))
      }
    }
    loadProfile()
  }, [user?.id])

  const handleChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!profile.name.trim()) {
      setMessage("Name is required")
      return
    }

    setLoading(true)
    try {
      // Save to database
      await saveUserProfile(user.id, profile)
      
      // Also update auth metadata
      await supabase.auth.updateUser({
        data: {
          name: profile.name,
          age: profile.age,
          gender: profile.gender,
          height: profile.height,
          weight: profile.weight,
          fitnessGoal: profile.fitnessGoal,
        }
      })

      // Create the first history point when a user provides weight for the first time.
      await seedInitialWeightHistory(user.id, profile.weight, "Initial weight from profile")

      setMessage("Profile updated successfully!")
      setIsEditing(false)
      setTimeout(() => setMessage(""), 3000)
    } catch (error) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }



  const inputStyle = {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 14,
    fontFamily: "inherit",
    marginBottom: 12,
  }

  const labelStyle = {
    display: "block",
    marginBottom: 6,
    fontWeight: 600,
    color: "var(--text)",
    fontSize: 14,
  }

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="profile" />
      <div style={{ maxWidth: 800, margin: "40px auto", padding: "0 40px" }}>
        <div style={{
          background: "white",
          borderRadius: 16,
          padding: 40,
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
            <h1 style={{ margin: 0, color: "var(--blue)" }}>My Profile</h1>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} style={{
                background: "var(--orange)",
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
              onMouseEnter={e => e.currentTarget.style.background = "#ff934d"}
              onMouseLeave={e => e.currentTarget.style.background = "var(--orange)"}
              >
                Edit Profile
              </button>
            )}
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

          <div style={{
            display: "grid",
            gridTemplateColumns: isEditing ? "1fr 1fr" : "1fr",
            gap: 24,
            marginBottom: 30
          }}>
            {/* Name */}
            <div>
              <label style={labelStyle}>Full Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={profile.name}
                  onChange={e => handleChange("name", e.target.value)}
                  style={inputStyle}
                  placeholder="Enter your full name"
                />
              ) : (
                <p style={{ margin: 0, color: "var(--text)", fontSize: 16 }}>{profile.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label style={labelStyle}>Email</label>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 16 }}>{profile.email}</p>
              <p style={{ margin: "8px 0 0 0", color: "var(--muted)", fontSize: 12 }}>Email cannot be changed</p>
            </div>

            {/* Age */}
            <div>
              <label style={labelStyle}>Age</label>
              {isEditing ? (
                <input
                  type="number"
                  value={profile.age}
                  onChange={e => handleChange("age", e.target.value)}
                  style={inputStyle}
                  placeholder="Enter your age"
                  min="1"
                />
              ) : (
                <p style={{ margin: 0, color: "var(--text)", fontSize: 16 }}>{profile.age || "Not specified"}</p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label style={labelStyle}>Gender</label>
              {isEditing ? (
                <select
                  value={profile.gender}
                  onChange={e => handleChange("gender", e.target.value)}
                  style={inputStyle}
                >
                  <option value="not-specified">Not specified</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              ) : (
                <p style={{ margin: 0, color: "var(--text)", fontSize: 16 }}>
                  {profile.gender === "not-specified" ? "Not specified" : profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)}
                </p>
              )}
            </div>

            {/* Height */}
            <div>
              <label style={labelStyle}>Height (cm)</label>
              {isEditing ? (
                <input
                  type="number"
                  value={profile.height}
                  onChange={e => handleChange("height", e.target.value)}
                  style={inputStyle}
                  placeholder="Enter your height"
                  min="1"
                />
              ) : (
                <p style={{ margin: 0, color: "var(--text)", fontSize: 16 }}>{profile.height || "Not specified"}</p>
              )}
            </div>

            {/* Weight */}
            <div>
              <label style={labelStyle}>Weight (kg)</label>
              {isEditing ? (
                <input
                  type="number"
                  value={profile.weight}
                  onChange={e => handleChange("weight", e.target.value)}
                  style={inputStyle}
                  placeholder="Enter your weight"
                  min="1"
                  step="0.1"
                />
              ) : (
                <p style={{ margin: 0, color: "var(--text)", fontSize: 16 }}>{profile.weight || "Not specified"}</p>
              )}
            </div>

            {/* Fitness Goal */}
            <div style={{ gridColumn: isEditing ? "1 / -1" : "1" }}>
              <label style={labelStyle}>Fitness Goal</label>
              {isEditing ? (
                <select
                  value={profile.fitnessGoal}
                  onChange={e => handleChange("fitnessGoal", e.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select a goal</option>
                  <option value="weight-loss">Weight Loss</option>
                  <option value="muscle-gain">Muscle Gain</option>
                  <option value="maintain">Maintain Weight</option>
                  <option value="endurance">Build Endurance</option>
                  <option value="flexibility">Improve Flexibility</option>
                </select>
              ) : (
                <p style={{ margin: 0, color: "var(--text)", fontSize: 16 }}>
                  {profile.fitnessGoal ? profile.fitnessGoal.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "Not specified"}
                </p>
              )}
            </div>
          </div>

          {isEditing && (
            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={handleSave}
                disabled={loading}
                style={{
                  background: "var(--orange)",
                  color: "white",
                  padding: "12px 32px",
                  borderRadius: 8,
                  border: "none",
                  cursor: loading ? "not-allowed" : "pointer",
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: "inherit",
                  opacity: loading ? 0.6 : 1,
                  transition: "opacity 0.2s"
                }}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false)
                  setMessage("")
                }}
                style={{
                  background: "transparent",
                  color: "var(--muted)",
                  padding: "12px 32px",
                  borderRadius: 8,
                  border: "1px solid #ddd",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: "inherit",
                  transition: "background 0.2s"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#f5f5f5"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                Cancel
              </button>
            </div>
          )}


        </div>
      </div>
    </div>
  )
}
