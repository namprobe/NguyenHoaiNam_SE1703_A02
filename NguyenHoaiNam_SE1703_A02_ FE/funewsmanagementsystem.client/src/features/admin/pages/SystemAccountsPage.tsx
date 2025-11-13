import { useAuthStore } from "@/entities/auth/stores/auth-store";
import { Button } from "@/shared/ui/button";
import { SystemAccountList } from "../components/SystemAccountList";

export function SystemAccountsPage() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user?.accountName}</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => window.location.href = "/admin"}>
              Dashboard
            </Button>
            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <SystemAccountList />
      </main>
    </div>
  );
}

