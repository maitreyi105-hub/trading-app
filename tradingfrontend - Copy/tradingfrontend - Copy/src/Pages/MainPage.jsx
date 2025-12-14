import React, { useState } from "react";
import Sidebar from "../Components/SideBar.jsx";
import AnalyzePage from "./AnalyzePage.jsx";
import HistoryPage from "./HistoryPage.jsx";
import "./MainPage.css";

export default function MainPage() {
  const [activeTab, setActiveTab] = useState("analyze");

  return (
    <div className="main-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="content">
        {activeTab === "analyze" && <AnalyzePage />}
        {activeTab === "history" && <HistoryPage />}
      </div>
    </div>
  );
}
