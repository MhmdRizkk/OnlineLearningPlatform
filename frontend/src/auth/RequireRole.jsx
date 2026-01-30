import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireRole({ role, allowAdmin = true }) {
  const { user, loading } = useAuth();

  if (loading) return null; // or spinner

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRoles = [];

  if (typeof user.role === "string") {
    userRoles.push(user.role);
  }

  if (Array.isArray(user.roles)) {
    userRoles.push(...user.roles);
  }

  const hasRole =
    userRoles.includes(role) ||
    (allowAdmin && userRoles.includes("Admin"));

  if (!hasRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
