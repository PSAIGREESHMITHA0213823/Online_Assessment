import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = ({ role }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = {
    admin: [
      { label: "Overview", path: "/admin", icon: "📊" },
      { label: "Create Test", path: "/admin/create-test", icon: "📝" },
      { label: "Assign Test", path: "/admin/assign-test", icon: "👤" },
      { label: "View Reports", path: "/admin/view-reports", icon: "📈" },
    ],
    student: [
      { label: "My Dashboard", path: "/student", icon: "🏠" },
      { label: "View Results", path: "/student/result", icon: "🏆" },
    ],
  };

  const currentMenu = menuItems[role] || [];

  return (
    <aside className="vantage-sidebar">
      <div className="sidebar-brand">VANTAGE</div>
      <nav className="sidebar-nav">
        {currentMenu.map((item) => (
          <button
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
