import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types/auth";
import "./Navbar.css";

const navigationByRole: Record<
  UserRole,
  Array<{ to: string; label: string }>
> = {
  ADMIN: [
    { to: "/", label: "Warehouse" },
    { to: "/shuttle", label: "Shuttle" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/users", label: "Users" },
  ],
  AUDITOR: [
    { to: "/", label: "Warehouse" },
    { to: "/shuttle", label: "Shuttle" },
    { to: "/dashboard", label: "Dashboard" },
  ],
  TECHNICIAN: [
    { to: "/", label: "Warehouse" },
    { to: "/shuttle", label: "Shuttle" },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo" aria-hidden="true">
          WH
        </span>
        <span>Warehouse Control</span>
      </div>

      <nav className="navbar-links" aria-label="Main navigation">
        {navigationByRole[user.role].map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              isActive ? "navbar-link active" : "navbar-link"
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="navbar-user">
        <span className="user-role">{user.role}</span>
        <span className="user-name">{user.username}</span>
        <button
          type="button"
          className="button secondary"
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>
    </header>
  );
}