import { useEffect, useState } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import AppShell from "./components/AppShell";
import Dashboard from "./pages/Dashboard";
import MemberPlans from "./pages/MemberPlans";
import TrainerAssignment from "./pages/TrainerAssignment";
import Attendance from "./pages/Attendance";
import PaymentTracking from "./pages/PaymentTracking";
import AdminUsers from "./pages/AdminUsers";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProtectedRoute from "./components/ProtectedRoute";
import { isAuthenticated } from "./services/AuthService";

function App() {
  // Re-render on sign in, sign out or an expired session, so ProtectedRoute runs again.
  const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());

  useEffect(() => {
    const syncAuth = () => setIsLoggedIn(isAuthenticated());
    window.addEventListener("auth-changed", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("auth-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  return (
    <Routes>
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/members" element={<MemberPlans />} />
        <Route path="/trainers" element={<TrainerAssignment />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/payments" element={<PaymentTracking />} />
        <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsers /></ProtectedRoute>} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="*" element={<Navigate to={isLoggedIn ? "/" : "/login"} replace />} />
    </Routes>
  );
}

export default App;
