import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthenticateWithRedirectCallback } from "@clerk/clerk-react";

import HomePage from "./pages/HomePage";
import LoginPage from "./Pages/LoginPage";
import MainPage from "./Pages/MainPage";
import ProtectedRoute from "./ProtectedRoute";

import ViewReportPage from "./Pages/ViewReportPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* GOOGLE SSO */}
        <Route
          path="/login/sso-callback"
          element={
            <AuthenticateWithRedirectCallback redirectUrl="/main" />
          }
        />

        {/* PROTECTED MAIN DASHBOARD */}
        <Route
          path="/main"
          element={
            <ProtectedRoute>
              <MainPage />
            </ProtectedRoute>
          }
        />

        {/* FULL REPORT VIEWER (protected) */}
        <Route
          path="/view/:id"
          element={
            <ProtectedRoute>
              <ViewReportPage />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}
