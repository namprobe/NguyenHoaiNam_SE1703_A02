import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore, useAuthIsAuthenticated, useAuthIsHydrated } from "@/entities/auth/stores/auth-store";
import { AccountRole } from "@/shared/types/common";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: AccountRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const isHydrated = useAuthIsHydrated();
  const isAuthenticated = useAuthIsAuthenticated();
  const { role } = useAuthStore();
  const location = useLocation();

  // Show loading while waiting for rehydration
  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-sm text-slate-600">Authenticating...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authenticated but not authorized for this route
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
          <p className="mt-2 text-muted-foreground">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

