"use client";

import { useEffect, useMemo, useState } from "react";
import { adminService } from "@/services/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Role, User } from "@/types";

const roles: Role[] = ["customer", "vendor", "admin"];

export function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const query = search ? `search=${encodeURIComponent(search)}&page=1&limit=50` : "page=1&limit=50";
      const response = await adminService.users(query);
      setUsers(response.data.users || []);
    } catch {
      setError("Failed to load users. Login as admin and ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadUsers();
    }, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const updateRole = async (userId: string, role: Role) => {
    setMessage("");
    setError("");
    try {
      await adminService.updateUserRole(userId, role);
      setMessage("User role updated");
      await loadUsers();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Failed to update user role");
    }
  };

  const toggleSupplierVerification = async (user: User) => {
    if (user.role !== "vendor") return;
    setMessage("");
    setError("");
    try {
      await adminService.verifySupplier(user._id, !user.verifiedSupplier);
      setMessage("Supplier verification updated");
      await loadUsers();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Failed to update supplier verification");
    }
  };

  const totals = useMemo(
    () => ({
      all: users.length,
      admins: users.filter((item) => item.role === "admin").length,
      vendors: users.filter((item) => item.role === "vendor").length,
      customers: users.filter((item) => item.role === "customer").length
    }),
    [users]
  );

  return (
    <section className="space-y-6">
      {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p> : null}
      {message ? <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{message}</p> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 text-sm">Users: {totals.all}</div>
        <div className="rounded-2xl border border-border bg-card p-4 text-sm">Admins: {totals.admins}</div>
        <div className="rounded-2xl border border-border bg-card p-4 text-sm">Vendors: {totals.vendors}</div>
        <div className="rounded-2xl border border-border bg-card p-4 text-sm">Customers: {totals.customers}</div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black">Users</h2>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search by name/email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="max-w-xs"
            />
            <Button variant="secondary" onClick={loadUsers}>
              Refresh
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground">
              <tr>
                <th className="pb-2">Name</th>
                <th className="pb-2">Email</th>
                <th className="pb-2">Role</th>
                <th className="pb-2">Supplier Status</th>
                <th className="pb-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {(loading ? [] : users).map((user) => (
                <tr key={user._id} className="border-t border-border">
                  <td className="py-3">{user.name}</td>
                  <td className="py-3">{user.email}</td>
                  <td className="py-3">
                    <select
                      value={user.role}
                      onChange={(event) => updateRole(user._id, event.target.value as Role)}
                      className="h-9 rounded-lg border border-border bg-background px-2 text-sm"
                    >
                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3">
                    {user.role === "vendor" ? (
                      <div className="flex items-center gap-2">
                        <Badge
                          className={
                            user.verifiedSupplier
                              ? "border-success/30 bg-success/10 text-success"
                              : "border-amber-500/30 bg-amber-500/10 text-amber-600"
                          }
                        >
                          {user.verifiedSupplier ? "Verified" : "Pending"}
                        </Badge>
                        <Button size="sm" variant="secondary" onClick={() => toggleSupplierVerification(user)}>
                          {user.verifiedSupplier ? "Unverify" : "Verify"}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">N/A</span>
                    )}
                  </td>
                  <td className="py-3">
                    <Button size="sm" variant="secondary" onClick={() => updateRole(user._id, user.role)}>
                      Save
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !users.length ? <p className="py-4 text-sm text-muted-foreground">No users found.</p> : null}
          {loading ? <p className="py-4 text-sm text-muted-foreground">Loading users...</p> : null}
        </div>
      </div>
    </section>
  );
}
