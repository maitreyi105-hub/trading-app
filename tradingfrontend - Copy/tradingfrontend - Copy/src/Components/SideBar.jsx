import React from "react";
import "./Sidebar.css";
import { FiBarChart2, FiClock, FiSettings } from "react-icons/fi";
import { BiLogOut } from "react-icons/bi";   // Clean logout icon
import { useUser, useClerk } from "@clerk/clerk-react";

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <div className="sidebar">

      {/* USER PROFILE */}
      <div className="profile-section">
        {user && (
          <>
            <img src={user.imageUrl} alt="profile" className="profile-pic" />
            <div className="profile-name">{user.fullName}</div>
            <div className="profile-email">
              {user.primaryEmailAddress?.emailAddress}
            </div>
          </>
        )}
      </div>

      {/* MENU */}
      <div className="menu">
        <div
          className={`menu-item ${activeTab === "analyze" ? "active" : ""}`}
          onClick={() => setActiveTab("analyze")}
        >
          <FiBarChart2 /> Analyze
        </div>

        <div
          className={`menu-item ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          <FiClock /> History
        </div>

        
      </div>

      {/* LOGOUT */}
      <div
        className="logout-row"
        onClick={() => signOut(() => (window.location.href = "/"))}
      >
        <BiLogOut className="logout-icon" />
        <span>Logout</span>
      </div>

    </div>
  );
}
