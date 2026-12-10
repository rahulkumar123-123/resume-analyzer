import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { refreshSession } from "./api/client";
import { useAuthStore } from "./store/authStore";
import { Loading } from "./components/State";
import AppLayout from "./components/AppLayout";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import NewAnalysis from "./pages/NewAnalysis";
import History from "./pages/History";
import Report from "./pages/Report";
import Settings from "./pages/Settings";

function Protected() {
  const { ready, accessToken } = useAuthStore();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!accessToken) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <AppLayout />;
}

export default function App() {
  // Without this, reloading the page would sign the user out.
  useEffect(() => { void refreshSession(); }, []);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/app" element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="new" element={<NewAnalysis />} />
        <Route path="resumes" element={<History />} />
        <Route path="resumes/:id" element={<Report />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
