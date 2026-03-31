import Topbar from "./Topbar"

const cards = [
  { icon: "assignment", label: "My Plan", page: "plan" },
  { icon: "monitoring", label: "Progress Tracker", page: "progress" },
  { icon: "fitness_center", label: "Fitness Centre", page: "fitness" },
  { icon: "calendar_meal", label: "Diet Preferences", page: "diet" },
  { icon: "nutrition", label: "Nutrition Info", page: "nutrition" },
  { icon: "compare", label: "Compare Foods", page: "compare" },
  { icon: "restaurant", label: "Cheat Day", page: "cheat" },
  { icon: "logout", label: "Logout", page: "logout", isLogout: true },
]

export default function Dashboard({ navigate, logout }) {
  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Topbar navigate={navigate} logout={logout} activePage="dashboard" />
      <div style={{ maxWidth: 1200, margin: "40px auto", padding: "0 40px" }}>
        <div style={{
          background: "white", borderRadius: 16, padding: 40,
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
        }}>
          <h1 style={{ color: "var(--blue)" }}>Dashboard</h1>
          <p style={{ color: "var(--muted)" }}>Welcome to your fitness & nutrition command center</p>

          <div style={{
            marginTop: 30, display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)", gap: 25
          }}>
            {cards.map(({ icon, label, page, isLogout }) => (
              <button key={page} onClick={() => isLogout ? logout() : navigate(page)}
                id={isLogout ? "logoutCard" : undefined}
                style={{
                  background: "white", padding: 30, borderRadius: 16,
                  border: "none", cursor: "pointer", color: "var(--text)",
                  fontSize: 18, fontWeight: 600, display: "flex", alignItems: "center",
                  gap: 12, transition: "all 0.2s", fontFamily: "inherit",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
                  textAlign: "left", width: "100%"
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = isLogout ? "#ff6b6b" : "var(--teal)"
                  e.currentTarget.style.color = "white"
                  e.currentTarget.style.transform = "translateY(-4px)"
                  e.currentTarget.style.boxShadow = "0 14px 35px rgba(0,0,0,0.12)"
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "white"
                  e.currentTarget.style.color = "var(--text)"
                  e.currentTarget.style.transform = "none"
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.06)"
                }}
              >
                <span className="material-symbols-outlined">{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
