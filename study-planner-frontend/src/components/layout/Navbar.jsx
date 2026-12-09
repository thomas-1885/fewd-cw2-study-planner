import { useContext, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router";
import { AuthContext } from "../../context/AuthContext";

const Navbar = () => {
  const { username, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <Link to="/dashboard" className="navbar-brand" onClick={closeMenu}>
        📚 Study Planner
      </Link>

      <button
        className="navbar-toggle"
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        ☰
      </button>

      <nav className={`navbar-links ${menuOpen ? "open" : ""}`}>
        <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
        <NavLink to="/tasks" end onClick={closeMenu}>Tasks</NavLink>
        <NavLink to="/calendar" onClick={closeMenu}>Calendar</NavLink>
        <Link to="/tasks/new" className="btn btn-primary" onClick={closeMenu}>
          + New task
        </Link>
        <span className="navbar-user">{username}</span>
        <button className="btn" onClick={handleLogout}>Log out</button>
      </nav>
    </header>
  );
};

export default Navbar;