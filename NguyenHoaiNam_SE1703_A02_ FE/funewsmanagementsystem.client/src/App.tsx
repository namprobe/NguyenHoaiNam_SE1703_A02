import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { useAuthStore, useAuthIsAuthenticated, useAuthRole, useAuthIsHydrated } from "@/entities/auth/stores/auth-store";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { AuthGuard } from "@/features/auth/components/AuthGuard";
import { AdminDashboardPage } from "@/features/admin/pages/DashboardPage";
import { SystemAccountsPage } from "@/features/admin/pages/SystemAccountsPage";
import { ReportsPage } from "@/features/admin/pages/ReportsPage";
import { StaffDashboardPage } from "@/features/staff/pages/DashboardPage";
import { CategoriesPage } from "@/features/staff/pages/CategoriesPage";
import { NewsArticlesPage } from "@/features/staff/pages/NewsArticlesPage";
import { MyArticlesPage } from "@/features/staff/pages/MyArticlesPage";
import { ProfilePage } from "@/features/staff/pages/ProfilePage";
import { NewsPage } from "@/features/public/pages/NewsPage";
import { NewsDetailPage } from "@/features/public/pages/NewsDetailPage";
import { LecturerDashboardPage } from "@/features/lecturer/pages/DashboardPage";
import { LecturerProfilePage } from "@/features/lecturer/pages/ProfilePage";
import { AccountRole } from "@/shared/types/common";

function App() {
  const isHydrated = useAuthIsHydrated();
  const isAuthenticated = useAuthIsAuthenticated();
  const role = useAuthRole();

  // Log state for debugging
  useEffect(() => {
    console.log("🔍 App state:", { isHydrated, isAuthenticated, role });
  }, [isHydrated, isAuthenticated, role]);

  // Handle unauthorized event
  useEffect(() => {
    const handleUnauthorized = () => {
      useAuthStore.getState().logout();
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // Show loading screen while waiting for rehydration
  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-sm text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Determine default route based on role
  const getDefaultRoute = () => {
    if (!isAuthenticated) return "/login";
    if (role === AccountRole.Admin) return "/admin";
    if (role === AccountRole.Staff) return "/staff";
    if (role === AccountRole.Lecturer) return "/lecturer";
    return "/login";
  };

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Public Routes - No Authentication Required */}
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailPage />} />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to={getDefaultRoute()} replace /> : <LoginForm />}
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <AuthGuard allowedRoles={[AccountRole.Admin]}>
              <AdminDashboardPage />
            </AuthGuard>
          }
        />
        <Route
          path="/admin/accounts"
          element={
            <AuthGuard allowedRoles={[AccountRole.Admin]}>
              <SystemAccountsPage />
            </AuthGuard>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <AuthGuard allowedRoles={[AccountRole.Admin]}>
              <ReportsPage />
            </AuthGuard>
          }
        />

        {/* Lecturer Routes */}
        <Route
          path="/lecturer"
          element={
            <AuthGuard allowedRoles={[AccountRole.Lecturer]}>
              <LecturerDashboardPage />
            </AuthGuard>
          }
        />
        <Route
          path="/lecturer/profile"
          element={
            <AuthGuard allowedRoles={[AccountRole.Lecturer]}>
              <LecturerProfilePage />
            </AuthGuard>
          }
        />

        {/* Staff Routes */}
        <Route
          path="/staff"
          element={
            <AuthGuard allowedRoles={[AccountRole.Staff]}>
              <StaffDashboardPage />
            </AuthGuard>
          }
        />
        <Route
          path="/staff/categories"
          element={
            <AuthGuard allowedRoles={[AccountRole.Staff]}>
              <CategoriesPage />
            </AuthGuard>
          }
        />
        <Route
          path="/staff/news"
          element={
            <AuthGuard allowedRoles={[AccountRole.Staff]}>
              <NewsArticlesPage />
            </AuthGuard>
          }
        />
        <Route
          path="/staff/my-articles"
          element={
            <AuthGuard allowedRoles={[AccountRole.Staff]}>
              <MyArticlesPage />
            </AuthGuard>
          }
        />
        <Route
          path="/staff/profile"
          element={
            <AuthGuard allowedRoles={[AccountRole.Staff]}>
              <ProfilePage />
            </AuthGuard>
          }
        />

        {/* Default redirect - Public News Page */}
        <Route path="/" element={<Navigate to="/news" replace />} />

        {/* 404 Not Found */}
        <Route
          path="*"
          element={
            <div className="flex min-h-screen items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold">404</h1>
                <p className="mt-2 text-muted-foreground">Page not found</p>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
