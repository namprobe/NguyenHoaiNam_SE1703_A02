import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/entities/auth/stores/auth-store";
import { systemAccountService } from "@/entities/system-accounts/services/system-account-service";
import type { ProfileResponse } from "@/entities/auth/types/profile";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/shared/ui/card";
import { toast } from "sonner";

export function LecturerProfilePage() {
  const navigate = useNavigate();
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

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-muted-foreground">Manage your account information and password</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate("/lecturer")} variant="outline">
              ← Back to Dashboard
            </Button>
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>
              {isEditing 
                ? "Update your display name and password" 
                : "View and manage your account details"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    <Label>Role</Label>
                    <Input
                      value="Lecturer"
                      disabled
                      className="bg-muted"
                    />
                  </div>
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
                  <Label htmlFor="accountEmail">Email Address</Label>
                  <Input
                    id="accountEmail"
                    type="email"
                    value={profile?.accountEmail || ""}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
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

        {!isEditing && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <p className="text-sm text-blue-800">
                💡 <strong>Tip:</strong> You can update your display name and password anytime. 
                If you need to change your email address, please contact the system administrator.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

