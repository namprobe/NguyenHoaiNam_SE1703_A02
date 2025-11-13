import { useState, useEffect } from "react";
import { systemAccountService } from "@/entities/system-accounts/services/system-account-service";
import type { SystemAccountResponse } from "@/entities/system-accounts/types/system-account";
import { AccountRole } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/shared/ui/dialog";

interface SystemAccountDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId: number | null;
  onEdit?: (id: number) => void;
}

export function SystemAccountDetailDialog({
  open,
  onOpenChange,
  accountId,
  onEdit,
}: SystemAccountDetailDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState<SystemAccountResponse | null>(null);

  useEffect(() => {
    if (open && accountId) {
      fetchAccount(accountId);
    }
  }, [open, accountId]);

  const fetchAccount = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const result = await systemAccountService.getById(id);
      
      if (result.isSuccess && result.data) {
        setAccount(result.data);
      } else {
        setError(result.message || "Failed to fetch account");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role: AccountRole) => {
    switch (role) {
      case AccountRole.Admin:
        return (
          <span className="inline-flex items-center rounded-full bg-purple-100 px-3 py-1 text-sm font-medium text-purple-800">
            Admin
          </span>
        );
      case AccountRole.Staff:
        return (
          <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
            Staff
          </span>
        );
      case AccountRole.Lecturer:
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
            Lecturer
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
            Unknown
          </span>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Account Details</DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="py-8 text-center text-muted-foreground">
            Loading account details...
          </div>
        )}

        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && account && (
          <div className="space-y-6">
            {/* Account Info Card */}
            <div className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Account ID</p>
                  <p className="text-2xl font-bold">#{account.accountID}</p>
                </div>
                <div>{getRoleBadge(account.accountRole)}</div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Full Name</p>
                  <p className="text-lg font-semibold">{account.accountName}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Email Address</p>
                  <p className="text-base text-gray-700">{account.accountEmail}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Role</p>
                  <p className="text-base">
                    {account.accountRole === AccountRole.Admin
                      ? "Administrator"
                      : account.accountRole === AccountRole.Staff
                      ? "Staff Member"
                      : account.accountRole === AccountRole.Lecturer
                      ? "Lecturer"
                      : "Unknown"}
                  </p>
                </div>
              </div>
            </div>

            {/* Permissions Info */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">Role Permissions</h3>
              <ul className="space-y-1 text-sm text-blue-800">
                {account.accountRole === AccountRole.Admin ? (
                  <>
                    <li>✓ Manage system accounts</li>
                    <li>✓ Full access to all news articles</li>
                    <li>✓ Manage categories and tags</li>
                    <li>✓ View statistics and reports</li>
                    <li>✓ Reset user passwords</li>
                  </>
                ) : account.accountRole === AccountRole.Staff ? (
                  <>
                    <li>✓ Create and manage own articles</li>
                    <li>✓ View all published articles</li>
                    <li>✓ Manage categories and tags</li>
                    <li>× Cannot manage system accounts</li>
                  </>
                ) : account.accountRole === AccountRole.Lecturer ? (
                  <>
                    <li>✓ View all active news articles</li>
                    <li>✓ Update own profile and password</li>
                    <li>× Cannot create or manage articles</li>
                    <li>× Cannot manage categories and tags</li>
                    <li>× Cannot manage system accounts</li>
                  </>
                ) : (
                  <li>Unknown role</li>
                )}
              </ul>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {account && onEdit && (
            <Button onClick={() => {
              onEdit(account.accountID);
              onOpenChange(false);
            }}>
              Edit Account
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

