import { useState, useEffect, useCallback, useRef } from "react"
import { supabase } from "../lib/supabase"
import LandingPage from "./pages/LandingPage"
import LoginPage from "./pages/LoginPage"
import Dashboard from "./pages/Dashboard"
import PlanPage from "./pages/PlanPage"
import ResultPage from "./pages/ResultPage"
import FitnessPage from "./pages/FitnessPage"
import DietPage from "./pages/DietPage"
import NutritionPage from "./pages/NutritionPage"
import ProgressPage from "./pages/ProgressPage"
import ComparePage from "./pages/ComparePage"
import CheatPage from "./pages/CheatPage"
import ProfilePage from "./pages/ProfilePage"
export default function App() {
  const [page, setPage] = useState("landing")
  const [user, setUser] = useState(null)
  const [planParams, setPlanParams] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showInactivityWarning, setShowInactivityWarning] = useState(false)

  const inactivityTimeoutRef = useRef(null)
  const inactivityWarningTimeoutRef = useRef(null)
  const userRef = useRef(null)

  const INACTIVITY_TIME = 30 * 60 * 1000
  const WARNING_TIME = 28 * 60 * 1000

  // Keep userRef in sync so timer callbacks can read current user without
  // being listed as a dependency (prevents callback recreation on every login)
  useEffect(() => { userRef.current = user }, [user])

  // Declared FIRST so resetInactivityTimer can reference it safely
  const handleInactivityLogout = useCallback(async () => {
    try {
      await supabase.auth.signOut()
      setUser(null)
      setPage("landing")
      setShowInactivityWarning(false)
      alert("You have been logged out due to inactivity")
    } catch (err) {
      console.error("Inactivity logout error:", err)
    }
  }, [])

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimeoutRef.current) clearTimeout(inactivityTimeoutRef.current)
    if (inactivityWarningTimeoutRef.current) clearTimeout(inactivityWarningTimeoutRef.current)
    setShowInactivityWarning(false)
    if (!userRef.current) return
    inactivityWarningTimeoutRef.current = setTimeout(() => {
      setShowInactivityWarning(true)
    }, WARNING_TIME)
    inactivityTimeoutRef.current = setTimeout(() => {
      handleInactivityLogout()
    }, INACTIVITY_TIME)
  }, [handleInactivityLogout])

  // Activity tracker — re-runs only when user logs in/out
  useEffect(() => {
    if (!user) return

    const handleUserActivity = () => {
      setShowInactivityWarning(false)
      resetInactivityTimer()
    }

    window.addEventListener("mousemove", handleUserActivity)
    window.addEventListener("keypress", handleUserActivity)
    window.addEventListener("click", handleUserActivity)
    window.addEventListener("scroll", handleUserActivity)
    window.addEventListener("touchstart", handleUserActivity)

    resetInactivityTimer()

    return () => {
      window.removeEventListener("mousemove", handleUserActivity)
      window.removeEventListener("keypress", handleUserActivity)
      window.removeEventListener("click", handleUserActivity)
      window.removeEventListener("scroll", handleUserActivity)
      window.removeEventListener("touchstart", handleUserActivity)
      if (inactivityTimeoutRef.current) clearTimeout(inactivityTimeoutRef.current)
      if (inactivityWarningTimeoutRef.current) clearTimeout(inactivityWarningTimeoutRef.current)
    }
  }, [user, resetInactivityTimer])

  // Auth — runs ONCE on mount only.
  // Previously had [page] as a dependency which re-subscribed onAuthStateChange
  // on every navigation, firing setUser with a new object on each page change
  // and triggering the infinite render loop.
  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (session?.user) {
          setUser(session.user)
          setPage("dashboard")
        }
        setLoading(false)
      } catch (err) {
        console.error("Auth initialization error:", err)
        setError(err.message)
        setLoading(false)
      }
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session?.user) setPage("landing")
    })

    return () => subscription.unsubscribe()
  }, [])

  const navigate = useCallback((p, params) => {
    setPlanParams(params ?? null)
    setPage(p)
  }, [])

  const logout = useCallback(async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setUser(null)
      setPage("landing")
    } catch (err) {
      console.error("Logout error:", err)
      setError(err.message)
    }
  }, [])

  const props = { navigate, user, logout }

  if (loading) {
    return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>Loading...</div>
  }

  if (error) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => setError(null)}>Dismiss</button>
      </div>
    )
  }

  return (
    <>
      {showInactivityWarning && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.5)", display: "flex",
          alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div style={{
            background: "white", borderRadius: 12, padding: 40, maxWidth: 400,
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)", textAlign: "center"
          }}>
            <h2 style={{ color: "var(--orange)", marginTop: 0 }}>Session Expiring</h2>
            <p style={{ color: "var(--muted)", marginBottom: 24 }}>
              You've been inactive for 28 minutes. You will be automatically logged out in 2 minutes.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={resetInactivityTimer} style={{
                background: "var(--orange)", color: "white", padding: "12px 24px",
                borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, fontFamily: "inherit"
              }}>Stay Active</button>
              <button onClick={logout} style={{
                background: "transparent", color: "var(--muted)", padding: "12px 24px",
                borderRadius: 8, border: "1px solid #ddd", cursor: "pointer", fontWeight: 600, fontFamily: "inherit"
              }}>Logout Now</button>
            </div>
          </div>
        </div>
      )}

      {page === "landing" && <LandingPage {...props} />}
      {page === "login" && <LoginPage {...props} />}
      {page === "dashboard" && <Dashboard {...props} />}
      {page === "profile" && <ProfilePage {...props} />}
      {page === "plan" && <PlanPage {...props} params={planParams} />}
      {page === "result" && <ResultPage {...props} params={planParams} />}
      {page === "fitness" && <FitnessPage {...props} />}
      {page === "diet" && <DietPage {...props} />}
      {page === "nutrition" && <NutritionPage {...props} />}
      {page === "progress" && <ProgressPage {...props} />}
      {page === "compare" && <ComparePage {...props} />}
      {page === "cheat" && <CheatPage {...props} />}
    </>
  )
}