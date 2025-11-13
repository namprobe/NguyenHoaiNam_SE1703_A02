import { useState, useEffect } from "react";
import { systemAccountService } from "@/entities/system-accounts/services/system-account-service";
import type { SystemAccountResponse } from "@/entities/system-accounts/types/system-account";
import { AccountRole } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select } from "@/shared/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/shared/ui/dialog";

interface SystemAccountFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  mode: "create" | "edit";
  account?: SystemAccountResponse | null;
}

export function SystemAccountFormDialog({
  open,
  onOpenChange,
  onSuccess,
  mode,
  account,
}: SystemAccountFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    accountName: "",
    accountEmail: "",
    accountPassword: "",
    confirmPassword: "",
    accountRole: AccountRole.Staff.toString(),
  });

  useEffect(() => {
    if (mode === "edit" && account) {
      setFormData({
        accountName: account.accountName,
        accountEmail: account.accountEmail,
        accountPassword: "",
        confirmPassword: "",
        accountRole: account.accountRole.toString(),
      });
    } else {
      setFormData({
        accountName: "",
        accountEmail: "",
        accountPassword: "",
        confirmPassword: "",
        accountRole: AccountRole.Staff.toString(),
      });
    }
    setError(null);
  }, [mode, account, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === "create") {
        // Validate password match
        if (formData.accountPassword !== formData.confirmPassword) {
          setError("Passwords do not match");
          setLoading(false);
          return;
        }

        const result = await systemAccountService.create({
          accountName: formData.accountName,
          accountEmail: formData.accountEmail,
          accountPassword: formData.accountPassword,
          confirmPassword: formData.confirmPassword,
          accountRole: parseInt(formData.accountRole) as AccountRole,
        });

        if (result.isSuccess) {
          onSuccess();
          onOpenChange(false);
        } else {
          setError(result.message || "Failed to create account");
        }
      } else if (account) {
        const result = await systemAccountService.update(account.accountID, {
          accountName: formData.accountName,
          accountEmail: formData.accountEmail,
          accountRole: parseInt(formData.accountRole) as AccountRole,
        });

        if (result.isSuccess) {
          onSuccess();
          onOpenChange(false);
        } else {
          setError(result.message || "Failed to update account");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Account" : "Edit Account"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="accountName">Name *</Label>
              <Input
                id="accountName"
                value={formData.accountName}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountEmail">Email *</Label>
              <Input
                id="accountEmail"
                type="email"
                value={formData.accountEmail}
                onChange={(e) => setFormData({ ...formData, accountEmail: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            {mode === "create" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="accountPassword">Password *</Label>
                  <Input
                    id="accountPassword"
                    type="password"
                    value={formData.accountPassword}
                    onChange={(e) => setFormData({ ...formData, accountPassword: e.target.value })}
                    required
                    disabled={loading}
                    minLength={8}
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum 8 characters
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password *</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                    disabled={loading}
                    minLength={8}
                  />
                  <p className="text-xs text-muted-foreground">
                    Re-enter your password
                  </p>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="accountRole">Role *</Label>
              <Select
                id="accountRole"
                value={formData.accountRole}
                onChange={(e) => setFormData({ ...formData, accountRole: e.target.value })}
                options={[
                  { value: AccountRole.Admin.toString(), label: "Admin" },
                  { value: AccountRole.Staff.toString(), label: "Staff" },
                  { value: AccountRole.Lecturer.toString(), label: "Lecturer" },
                ]}
                disabled={loading}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : mode === "create" ? "Create" : "Update"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

