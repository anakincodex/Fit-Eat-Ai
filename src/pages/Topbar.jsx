export default function Topbar({ navigate, logout, activePage }) {
  const links = [
    { label: "Dashboard", page: "dashboard" },
    { label: "My Plan", page: "plan" },
    { label: "Fitness", page: "fitness" },
    { label: "Diet", page: "diet" },
    { label: "Progress", page: "progress" },
    { label: "Profile", page: "profile" },
  ]

  return (
    <nav style={{
      height: 64, background: "white", borderBottom: "1px solid #e0e0e0",
      display: "flex", alignItems: "center", padding: "0 40px",
      position: "sticky", top: 0, zIndex: 100
    }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: "var(--blue)", minWidth: 140 }}>
        Fit-Eat-AI
      </div>
      <div style={{ flex: 1, display: "flex", justifyContent: "center", gap: 30 }}>
        {links.map(({ label, page }) => (
          <button key={page} onClick={() => navigate(page)} style={{
            background: "none", border: "none", cursor: "pointer",
            color: activePage === page ? "var(--orange)" : "var(--muted)",
            fontWeight: 600, fontSize: 14, fontFamily: "inherit",
            borderBottom: activePage === page ? "2px solid var(--orange)" : "none",
            paddingBottom: activePage === page ? 2 : 0,
            transition: "color 0.2s"
          }}>
            {label}
          </button>
        ))}
      </div>
      <button onClick={logout} style={{
        background: "none", border: "none", cursor: "pointer",
        color: "var(--orange)", fontWeight: 600, fontSize: 14, fontFamily: "inherit"
      }}>
        Logout
      </button>
    </nav>
  )
}
