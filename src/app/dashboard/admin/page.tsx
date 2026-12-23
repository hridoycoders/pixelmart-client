"use client";

import { useState, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopNav } from "@/components/dashboard/top-nav";
import { Table, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { usePixelMartTheme } from "@/components/providers/theme-provider";
import { useRequireRole } from "@/components/providers/auth-provider";

function AdminOverviewStats() {
  const { theme } = usePixelMartTheme();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSellers: 0,
    totalBuyers: 0,
    totalProducts: 0,
    pendingApprovals: 0,
    totalOrders: 0,
    verifiedGrossRevenue: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/admin/stats`);
        if (!res.ok) throw new Error("Failed to fetch stats");
        const data = await res.json();
        setStats(data.stats);
      } catch (err) {
        console.error("Failed to fetch admin stats:", err);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Total Users</p>
        <p className="text-2xl font-bold text-foreground">{stats.totalUsers}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Total Sellers</p>
        <p className="text-2xl font-bold text-primary">{stats.totalSellers}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Total Buyers</p>
        <p className="text-2xl font-bold text-primary">{stats.totalBuyers}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Total Products</p>
        <p className="text-2xl font-bold text-primary">{stats.totalProducts}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Pending Approvals</p>
        <p className="text-2xl font-bold text-warning">{stats.pendingApprovals}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Total Orders</p>
        <p className="text-2xl font-bold text-primary">{stats.totalOrders}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Verified Revenue</p>
        <p className="text-2xl font-bold text-primary">${stats.verifiedGrossRevenue}</p>
      </div>
    </div>
  );
}

interface AdminUserRow {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  isBlocked?: boolean;
  avatar?: string;
  joined?: string;
}

function UsersTable() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/admin/users`);
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        setUsers(data.users);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  if (loading) {
    return <p className="text-muted-foreground">Loading usersâ€¦</p>;
  }

  return (
    <Table>
      <TableHead>
        <tr>
          <TableCell>User</TableCell>
          <TableCell className="text-center">Role</TableCell>
          <TableCell className="text-center">Status</TableCell>
          <TableCell className="text-right">Joined</TableCell>
        </tr>
      </TableHead>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <img
                src={user.avatar || "/placeholder-avatar.svg"}
                alt={user.name}
                className="w-6 h-6 rounded-full object-cover mr-3"
                loading="lazy"
              />
              <span className="font-medium text-foreground">{user.name}</span>
              <span className="text-xs text-muted-foreground">{user.email}</span>
            </TableCell>
            <TableCell className="text-center">
              {user.role === "admin" && (
                <span className="status-badge seller">Admin</span>
              )}
              {user.role === "seller" && (
                <span className="status-badge pending">Seller</span>
              )}
              {user.role === "buyer" && (
                <span className="status-badge buyer">Buyer</span>
              )}
            </TableCell>
            <TableCell className="text-right">{user.joined || ""}</TableCell>
          </TableRow>
        ))}
        {users.length === 0 && (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-muted-foreground">
              No users found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export default function AdminDashboard() {
  const { isPending: authPending, authorized } = useRequireRole(["admin"]);
  const { theme } = usePixelMartTheme();
  const pathname = usePathname();

  // The theme class is applied to <html> by the theme provider's effect;
  // mutating document during render breaks server prerendering.

  if (authPending || !authorized) return null;

  return (
    <div className="min-h-screen">
      <DashboardTopNav />
      <DashboardSidebar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="pt-6 pb-8">
            <AdminOverviewStats />

            <div className="mt-8 space-y-4">
              <FadeIn>
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Users</p>
                <UsersTable />
              </FadeIn>
            </div>

            <div className="mt-8 space-y-4">
              <FadeIn>
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Sellers</p>
                <p className="text-sm text-muted-foreground">Under construction</p>
              </FadeIn>
            </div>

            <div className="mt-8 space-y-4">
              <FadeIn>
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Products</p>
                <p className="text-sm text-muted-foreground">Under construction</p>
              </FadeIn>
            </div>
          </div>
        </FadeIn>
      </main>
    </div>
  );
}
