import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import type { Permission } from "@/lib/permissions";

interface ProtectedRouteProps {
  requires: Permission | Permission[];
}

export function ProtectedRoute({ requires }: ProtectedRouteProps) {
  const { hasAnyPermission } = useAuth();
  const perms = Array.isArray(requires) ? requires : [requires];

  if (!hasAnyPermission(...perms)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
