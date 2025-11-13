import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/entities/auth/stores/auth-store";
import { Button } from "@/shared/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/shared/ui/card";

export function LecturerDashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Lecturer Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.accountName}</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Browse News</CardTitle>
              <CardDescription>View all active news articles</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => navigate("/news")}>
                View News Articles
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>My Profile</CardTitle>
              <CardDescription>Update your information</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => navigate("/lecturer/profile")}>
                Edit Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">
              <span className="font-medium">Email:</span> {user?.accountEmail}
            </p>
            <p className="text-sm">
              <span className="font-medium">Role:</span> Lecturer
            </p>
            <p className="text-sm">
              <span className="font-medium">Account ID:</span> {user?.accountID}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">👨‍🏫 Lecturer Access</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800">
            <p>As a Lecturer, you have read-only access to browse active news articles.</p>
            <p className="mt-2">
              You can view all published news content but cannot create, edit, or manage articles.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

