import { useState, useEffect } from "react";
import { useAuthStore } from "@/entities/auth/stores/auth-store";
import { systemAccountService } from "@/entities/system-accounts/services/system-account-service";
import type { ProfileResponse } from "@/entities/auth/types/profile";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/shared/ui/card";
import { toast } from "sonner";

export function ProfilePage() {
  const { logout } = useAuthStore();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  
  const [formData, setFormData] = useState({
    accountName: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Load profile on mount
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoadingProfile(true);
      const result = await systemAccountService.getMyProfile();
      if (result.isSuccess && result.data) {
        setProfile(result.data);
        setFormData({
          accountName: result.data.accountName,
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast.error(result.message || "Failed to load profile");
      }
    } catch (err) {
      toast.error("Failed to load profile");
      console.error(err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate password match if password is being changed
      if (formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          toast.error("Passwords do not match");
          setLoading(false);
          return;
        }
        if (formData.newPassword.length < 8) {
          toast.error("Password must be at least 8 characters");
          setLoading(false);
          return;
        }
      }

      const result = await systemAccountService.updateMyProfile({
        accountName: formData.accountName,
        newPassword: formData.newPassword || undefined,
      });

      if (result.isSuccess) {
        toast.success("Profile updated successfully");
        setIsEditing(false);
        setFormData({ ...formData, newPassword: "", confirmPassword: "" });
        await loadProfile(); // Reload profile
      } else {
        toast.error(result.message || "Failed to update profile");
      }
    } catch (err) {
      toast.error("Failed to update profile");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      accountName: profile?.accountName || "",
      newPassword: "",
      confirmPassword: "",
    });
    setIsEditing(false);
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Staff Panel</h1>
            <p className="text-sm text-muted-foreground">Welcome, {profile?.accountName}</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => window.location.href = "/staff"}>
              Dashboard
            </Button>
            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>My Profile</CardTitle>
            <CardDescription>Manage your personal information and password</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="accountID">Account ID</Label>
                  <Input
                    id="accountID"
                    value={profile?.accountID || ""}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountName">Display Name *</Label>
                  <Input
                    id="accountName"
                    value={formData.accountName}
                    onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                    required
                    disabled={!isEditing || loading}
                    minLength={2}
                    maxLength={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountEmail">Email</Label>
                  <Input
                    id="accountEmail"
                    type="email"
                    value={profile?.accountEmail || ""}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input
                    value="Staff"
                    disabled
                    className="bg-muted"
                  />
                </div>

                {isEditing && (
                  <>
                    <div className="pt-4 border-t">
                      <h3 className="font-semibold mb-4">Change Password (Optional)</h3>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="newPassword">New Password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            value={formData.newPassword}
                            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                            disabled={loading}
                            minLength={8}
                            maxLength={100}
                            placeholder="Leave blank to keep current password"
                          />
                          <p className="text-xs text-muted-foreground">
                            Minimum 8 characters (leave blank to keep current password)
                          </p>
                        </div>

                        {formData.newPassword && (
                          <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <Input
                              id="confirmPassword"
                              type="password"
                              value={formData.confirmPassword}
                              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                              disabled={loading}
                              minLength={8}
                              maxLength={100}
                              placeholder="Re-enter new password"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {!isEditing ? (
                <Button type="button" onClick={() => setIsEditing(true)} className="w-full">
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

