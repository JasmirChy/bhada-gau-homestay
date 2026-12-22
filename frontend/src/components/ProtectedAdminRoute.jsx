import { Navigate } from "react-router-dom";

export default function ProtectedAdminRoute({ children }) {
  const token = localStorage.getItem("bhada_admin_access");
  if (!token) {
    return <Navigate to="/auth/admin" replace />;
  }
  return children;
}
