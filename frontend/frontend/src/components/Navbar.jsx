import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css"; // High-fidelity stylesheet

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav className="vantage-navbar">
      <div className="nav-container">
        <div className="nav-brand" onClick={() => navigate("/")}>
          <span className="brand-logo"></span>
          OnlineAssessment
        </div>

        <div className="nav-actions">
          {!token ? (
            <>
              <Link 
                to="/" 
                className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
              >
                Sign in
              </Link>
              <Link 
                to="/register" 
                className="nav-btn-primary"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="user-control">
              <button onClick={handleLogout} className="nav-btn-secondary">
                Sign out
              </button>
              <div className="user-avatar-mini"></div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
