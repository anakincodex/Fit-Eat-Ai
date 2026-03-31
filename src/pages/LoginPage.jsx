import { useState } from "react"
import { supabase } from "../../lib/supabase"

export default function LoginPage({ navigate }) {
  const [mode, setMode] = useState("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
  const validatePassword = (v) => v.length >= 6

  const handleLogin = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!validateEmail(email)) errs.email = "Please enter a valid email address"
    if (!validatePassword(password)) errs.password = "Password must be at least 6 characters"
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) { setErrors({ form: error.message }); return }
    navigate("dashboard")
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!name.trim()) errs.name = "Full name is required"
    if (!validateEmail(email)) errs.email = "Please enter a valid email address"
    if (!validatePassword(password)) errs.password = "Password must be at least 6 characters"
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email, password, options: { data: { name } }
    })
    setLoading(false)
    if (error) { setErrors({ form: error.message }); return }
    alert("Account created successfully!")
    setMode("login")
  }

  const inputStyle = (field) => ({
    width: "100%", padding: 14, borderRadius: 10,
    border: errors[field] ? "2px solid #d32f2f" : "1px solid #ddd",
    marginBottom: errors[field] ? 4 : 20, fontSize: 14,
    fontFamily: "inherit", boxSizing: "border-box",
    backgroundColor: errors[field] ? "#ffebee" : "white",
    outline: "none"
  })

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: "var(--bg)"
    }}>
      {mode === "login" ? (
        <div style={{
          background: "white", borderRadius: 16, padding: 40,
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)", width: 360
        }}>
          <h1 style={{ color: "var(--blue)", marginBottom: 24 }}>Login</h1>
          {errors.form && <p style={{ color: "#d32f2f", marginBottom: 12 }}>{errors.form}</p>}
          <form onSubmit={handleLogin}>
            <input style={inputStyle("email")} type="email" placeholder="Email"
              value={email} onChange={e => setEmail(e.target.value)} />
            {errors.email && <p style={{ color: "#d32f2f", fontSize: 13, marginBottom: 12 }}>{errors.email}</p>}
            <input style={inputStyle("password")} type="password" placeholder="Password"
              value={password} onChange={e => setPassword(e.target.value)} />
            {errors.password && <p style={{ color: "#d32f2f", fontSize: 13, marginBottom: 12 }}>{errors.password}</p>}
            <button className="btn" type="submit" disabled={loading} style={{ width: "100%", marginBottom: 10 }}>
              {loading ? "Logging in..." : "Login"}
            </button>
            <button type="button" className="btn" onClick={() => { setMode("signup"); setErrors({}) }}
              style={{ width: "100%", background: "var(--teal)" }}>
              Create Account
            </button>
          </form>
        </div>
      ) : (
        <div style={{
          background: "white", borderRadius: 16, padding: 40,
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)", width: 360
        }}>
          <h1 style={{ color: "var(--blue)", marginBottom: 24 }}>Create Account</h1>
          {errors.form && <p style={{ color: "#d32f2f", marginBottom: 12 }}>{errors.form}</p>}
          <form onSubmit={handleSignup}>
            <input style={inputStyle("name")} type="text" placeholder="Full Name"
              value={name} onChange={e => setName(e.target.value)} />
            {errors.name && <p style={{ color: "#d32f2f", fontSize: 13, marginBottom: 12 }}>{errors.name}</p>}
            <input style={inputStyle("email")} type="email" placeholder="Email"
              value={email} onChange={e => setEmail(e.target.value)} />
            {errors.email && <p style={{ color: "#d32f2f", fontSize: 13, marginBottom: 12 }}>{errors.email}</p>}
            <input style={inputStyle("password")} type="password" placeholder="Password"
              value={password} onChange={e => setPassword(e.target.value)} />
            {errors.password && <p style={{ color: "#d32f2f", fontSize: 13, marginBottom: 12 }}>{errors.password}</p>}
            <button className="btn" type="submit" disabled={loading} style={{ width: "100%", marginBottom: 10 }}>
              {loading ? "Creating..." : "Create Account"}
            </button>
            <button type="button" className="btn" onClick={() => { setMode("login"); setErrors({}) }}
              style={{ width: "100%", background: "var(--teal)" }}>
              Back to Login
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
