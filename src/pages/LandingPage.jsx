import { useState, useEffect } from "react"

const features = [
  { icon: "fitness_center", title: "Smart Workouts", desc: "Personalized daily plans that adapt as you progress — beginner to expert, automatically." },
  { icon: "restaurant", title: "Diet & Nutrition", desc: "Diet plans, real food search via USDA, and side-by-side food comparison." },
  { icon: "monitoring", title: "Progress Tracking", desc: "Log your weight, visualize trends, and watch your streak grow day by day." },
  { icon: "local_fire_department", title: "Calorie Awareness", desc: "Track your cheat meals, understand calories burned, and stay in control." },
]

const stats = [
  { value: "800+", label: "Exercises" },
  { value: "7-Day", label: "Periodized Plans" },
  { value: "100%", label: "Free to Use" },
]

export default function LandingPage({ navigate }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => { setTimeout(() => setVisible(true), 80) }, [])

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh", overflowX: "hidden" }}>
      {/* Nav */}
      <nav style={{
        height: 64, background: "white", borderBottom: "1px solid #e8e8e8",
        display: "flex", alignItems: "center", padding: "0 48px",
        position: "sticky", top: 0, zIndex: 100,
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)"
      }}>
        <span style={{ fontSize: 22, fontWeight: 800, color: "var(--blue)", flex: 1 }}>Fit-Eat-AI</span>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => navigate("login")} style={{
            background: "none", border: "1.5px solid var(--blue)", color: "var(--blue)",
            padding: "8px 22px", borderRadius: 30, fontWeight: 600, fontSize: 14,
            cursor: "pointer", fontFamily: "inherit"
          }}>Log In</button>
          <button onClick={() => navigate("login")} className="btn">Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <div style={{
        maxWidth: 1100, margin: "0 auto", padding: "80px 40px 60px",
        opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(24px)",
        transition: "opacity 0.6s ease, transform 0.6s ease"
      }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <div style={{
            display: "inline-block", background: "#fff3e8", color: "var(--orange)",
            borderRadius: 30, padding: "6px 18px", fontSize: 13, fontWeight: 700,
            marginBottom: 20, letterSpacing: "0.04em"
          }}>
            🔥 YOUR PERSONAL FITNESS & NUTRITION ASSISTANT
          </div>
          <h1 style={{ fontSize: 52, lineHeight: 1.1, margin: "0 auto 20px", maxWidth: 700 }}>
            Train smarter.<br />
            <span style={{ color: "var(--orange)" }}>Eat better.</span> Feel great.
          </h1>
          <p style={{ fontSize: 18, color: "var(--muted)", maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.7 }}>
            Fit-Eat-AI builds personalized workouts based on your goal and fitness level,
            tracks your progress, and helps you understand exactly what you're eating.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => navigate("login")} className="btn" style={{ fontSize: 16, padding: "16px 36px" }}>
              Start for Free →
            </button>
            <button onClick={() => navigate("login")} style={{
              background: "white", border: "1.5px solid #ddd", color: "var(--text)",
              padding: "16px 36px", borderRadius: 30, fontWeight: 600, fontSize: 16,
              cursor: "pointer", fontFamily: "inherit"
            }}>
              Log In
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div style={{
          display: "flex", justifyContent: "center", gap: 0,
          background: "white", borderRadius: 20, padding: "28px 48px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.06)", marginBottom: 64,
          flexWrap: "wrap"
        }}>
          {stats.map(({ value, label }, i) => (
            <div key={label} style={{
              textAlign: "center", padding: "0 48px",
              borderRight: i < stats.length - 1 ? "1.5px solid #eee" : "none"
            }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: "var(--orange)" }}>{value}</div>
              <div style={{ fontSize: 13, color: "var(--muted)", fontWeight: 600, marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Features */}
        <h2 style={{ textAlign: "center", marginBottom: 36, fontSize: 28 }}>Everything you need in one place</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24, marginBottom: 64 }}>
          {features.map(({ icon, title, desc }) => (
            <div key={title} style={{
              background: "white", borderRadius: 20, padding: 30,
              boxShadow: "0 4px 16px rgba(0,0,0,0.05)"
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                background: "linear-gradient(135deg, var(--orange), #ff934d)",
                display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: 16
              }}>
                <span className="material-symbols-outlined" style={{ color: "white", fontSize: 26 }}>{icon}</span>
              </div>
              <h3 style={{ margin: "0 0 10px", fontSize: 17 }}>{title}</h3>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 14, lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{
          background: "linear-gradient(135deg, var(--blue) 0%, #3a5f78 100%)",
          borderRadius: 24, padding: "48px 40px", textAlign: "center", color: "white"
        }}>
          <h2 style={{ color: "white", fontSize: 30, margin: "0 0 12px" }}>Ready to get started?</h2>
          <p style={{ color: "rgba(255,255,255,0.75)", margin: "0 0 28px", fontSize: 16 }}>
            It's free. No credit card required.
          </p>
          <button onClick={() => navigate("login")} className="btn" style={{ fontSize: 16, padding: "16px 40px" }}>
            Create your account →
          </button>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "32px 20px", color: "var(--muted)", fontSize: 13 }}>
        Built for everyone. © 2026 Fit-Eat-AI.
      </div>
    </div>
  )
}