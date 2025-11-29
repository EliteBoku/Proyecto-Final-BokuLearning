import React from "react";
import { Link } from "react-router-dom";
import "./Sidebar.css"; 

export default function Sidebar({ active = "dashboard" }) {
  return (
    <aside className="lms-sidebar">
      <nav className="lms-sidebar__nav">
        <ul>
          <li className={active === "dashboard" ? "active" : ""}>
            <Link to="/dashboard">Dashboard</Link>
          </li>
          <li className={active === "courses" ? "active" : ""}>
            <Link to="/courses-admin">Courses</Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
