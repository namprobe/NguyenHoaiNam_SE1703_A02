import { useState, useEffect } from "react";
import { systemAccountService } from "@/entities/system-accounts/services/system-account-service";
import type { SystemAccountResponse } from "@/entities/system-accounts/types/system-account";
import { AccountRole } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select } from "@/shared/ui/select";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/shared/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/shared/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/shared/ui/dialog";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { SystemAccountFormDialog } from "./SystemAccountFormDialog";
import { SystemAccountDetailDialog } from "./SystemAccountDetailDialog";
import { toast } from "sonner";

export function SystemAccountList() {
  const [accounts, setAccounts] = useState<SystemAccountResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;
  
  // Filters
  const [searchEmail, setSearchEmail] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState("accountid");
  const [isAscending, setIsAscending] = useState(false);
  
  // Dialogs
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<SystemAccountResponse | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await systemAccountService.getList({
        pageNumber: currentPage,
        pageSize: pageSize,
        searchTerm: searchEmail || undefined,
        sortBy,
        isAscending,
        accountRole: roleFilter ? (parseInt(roleFilter) as AccountRole) : undefined,
      });
      
      if (result.isSuccess && result.data) {
        setAccounts(result.data.items);
        setTotalItems(result.data.totalItems);
        setTotalPages(result.data.totalPages);
      } else {
        setError(result.message || "Failed to fetch accounts");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, [currentPage, searchEmail, roleFilter, sortBy, isAscending]);

  const handleDelete = async () => {
    if (!selectedAccount) return;
    
    try {
      setDeleteLoading(true);
      const result = await systemAccountService.delete(selectedAccount.accountID);
      
      if (result.isSuccess) {
        toast.success("Account deleted successfully");
        await fetchAccounts();
        setDeleteDialogOpen(false);
        setSelectedAccount(null);
      } else {
        toast.error(result.message || "Failed to delete account");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!selectedAccount || !newPassword) return;
    
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    
    try {
      setResetPasswordLoading(true);
      const result = await systemAccountService.resetPassword(selectedAccount.accountID, newPassword);
      
      if (result.isSuccess) {
        toast.success("Password reset successfully");
        setResetPasswordDialogOpen(false);
        setSelectedAccount(null);
        setNewPassword("");
      } else {
        toast.error(result.message || "Failed to reset password");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setResetPasswordLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchAccounts();
  };

  const getRoleName = (role: AccountRole) => {
    switch (role) {
      case AccountRole.Admin:
        return "Admin";
      case AccountRole.Staff:
        return "Staff";
      case AccountRole.Lecturer:
        return "Lecturer";
      default:
        return "Unknown";
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>System Accounts</CardTitle>
          <Button onClick={() => setCreateDialogOpen(true)}>
            Create Account
          </Button>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <form onSubmit={handleSearch} className="space-y-4 mb-6">
            <div className="flex gap-4">
              <Input
                placeholder="Search by email..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="max-w-sm"
              />
              <Select
                options={[
                  { value: "", label: "All Roles" },
                  { value: AccountRole.Admin.toString(), label: "Admin" },
                  { value: AccountRole.Staff.toString(), label: "Staff" },
                  { value: AccountRole.Lecturer.toString(), label: "Lecturer" },
                ]}
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-40"
              />
              <Button type="submit">Search</Button>
            </div>
            <div className="flex gap-4">
              <Select
                options={[
                  { value: "accountid", label: "Account ID" },
                  { value: "name", label: "Name" },
                  { value: "email", label: "Email" },
                  { value: "role", label: "Role" },
                ]}
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-48"
              />
              <Select
                options={[
                  { value: "desc", label: "Descending" },
                  { value: "asc", label: "Ascending" },
                ]}
                value={isAscending ? "asc" : "desc"}
                onChange={(e) => {
                  setIsAscending(e.target.value === "asc");
                  setCurrentPage(1);
                }}
                className="w-40"
              />
            </div>
          </form>

          {/* Loading/Error States */}
          {loading && <div className="text-center py-8">Loading...</div>}
          {error && <div className="text-destructive text-center py-8">{error}</div>}

          {/* Table */}
          {!loading && !error && (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No accounts found
                      </TableCell>
                    </TableRow>
                  ) : (
                    accounts.map((account) => (
                      <TableRow key={account.accountID}>
                        <TableCell>{account.accountID}</TableCell>
                        <TableCell>{account.accountName}</TableCell>
                        <TableCell>{account.accountEmail}</TableCell>
                        <TableCell>{getRoleName(account.accountRole)}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedAccountId(account.accountID);
                              setViewDialogOpen(true);
                            }}
                          >
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedAccount(account);
                              setEditDialogOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSelectedAccount(account);
                              setNewPassword("");
                              setResetPasswordDialogOpen(true);
                            }}
                          >
                            Reset Password
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedAccount(account);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {accounts.length} of {totalItems} accounts
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-2 px-4">
                    Page {currentPage} of {totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <SystemAccountFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          fetchAccounts();
          toast.success("Account created successfully");
        }}
        mode="create"
      />

      {/* Edit Dialog */}
      <SystemAccountFormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={() => {
          fetchAccounts();
          toast.success("Account updated successfully");
        }}
        mode="edit"
        account={selectedAccount}
      />

      {/* Delete Confirmation */}
      <SystemAccountDetailDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        accountId={selectedAccountId}
        onEdit={(id) => {
          setSelectedAccount(accounts.find(a => a.accountID === id) || null);
          setEditDialogOpen(true);
        }}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Account"
        description={`Are you sure you want to delete ${selectedAccount?.accountName}? This action cannot be undone.`}
        onConfirm={handleDelete}
        isLoading={deleteLoading}
        confirmText="Delete"
      />

      {/* Reset Password Dialog */}
      <Dialog open={resetPasswordDialogOpen} onOpenChange={setResetPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password for {selectedAccount?.accountName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password *</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 8 characters)"
                minLength={8}
                disabled={resetPasswordLoading}
              />
              <p className="text-xs text-muted-foreground">
                Minimum 8 characters. User will be able to login with this password immediately.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setResetPasswordDialogOpen(false);
                setNewPassword("");
              }}
              disabled={resetPasswordLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleResetPassword}
              disabled={resetPasswordLoading || !newPassword || newPassword.length < 8}
            >
              {resetPasswordLoading ? "Resetting..." : "Reset Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

