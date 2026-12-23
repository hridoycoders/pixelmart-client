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
import { apiRequest } from "@/lib/api";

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

interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface AdminReviewRow {
  id: string;
  productId: string;
  productTitle: string | null;
  author: string;
  rating: number;
  content?: string;
  moderationStatus: "pending" | "approved" | "rejected";
  verifiedPurchase: boolean;
  createdAt: string;
}

function ReviewModerationTable() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams({ page: String(page), limit: "5" });
        if (statusFilter) query.set("moderationStatus", statusFilter);
        const payload = await apiRequest<{ data: { reviews: AdminReviewRow[] }; meta: PageMeta | null }>(
          `/api/admin/reviews?${query.toString()}`
        );
        if (cancelled) return;
        setReviews(payload.data.reviews);
        setMeta(payload.meta);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load reviews");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, page, reloadKey]);

  const moderate = async (reviewId: string, moderationStatus: "approved" | "rejected" | "pending") => {
    if (busyId) return;
    setBusyId(reviewId);
    setError(null);
    try {
      await apiRequest(`/api/admin/reviews/${reviewId}/moderate`, { method: "PATCH", body: { moderationStatus } });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not moderate review");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          Status
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
            aria-label="Filter reviews by moderation status"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
        </label>
        {meta && <span className="text-xs text-muted-foreground">{meta.total} review{meta.total === 1 ? "" : "s"}</span>}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading reviews…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && (
        <Table>
          <TableHead>
            <tr>
              <TableCell>Product</TableCell>
              <TableCell className="text-center">Rating</TableCell>
              <TableCell>Review</TableCell>
              <TableCell className="text-center">Status</TableCell>
              <TableCell className="text-right">Actions</TableCell>
            </tr>
          </TableHead>
          <TableBody>
            {reviews.map((review) => (
              <TableRow key={review.id}>
                <TableCell className="max-w-40 truncate">{review.productTitle ?? review.productId}</TableCell>
                <TableCell className="text-center">{review.rating}/5</TableCell>
                <TableCell className="max-w-64">
                  <span className="block truncate text-sm">{review.content ?? "—"}</span>
                  <span className="text-xs text-muted-foreground">{review.author} · {new Date(review.createdAt).toLocaleDateString()}</span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="status-badge">{review.moderationStatus}</span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="flex justify-end gap-1">
                    <Button size="sm" variant="outline" disabled={busyId === review.id} onClick={() => void moderate(review.id, "approved")}>Approve</Button>
                    <Button size="sm" variant="outline" disabled={busyId === review.id} onClick={() => void moderate(review.id, "rejected")}>Reject</Button>
                    <Button size="sm" variant="ghost" disabled={busyId === review.id} onClick={() => void moderate(review.id, "pending")}>Hide</Button>
                  </span>
                </TableCell>
              </TableRow>
            ))}
            {reviews.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">No reviews found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {meta && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>Prev</Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>Next</Button>
          </span>
        </div>
      )}
    </div>
  );
}

interface SellerApplicationRow {
  id: string;
  storeName: string;
  storeDescription: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  applicant: { name: string | null; email: string | null; role: string | null };
}

function SellerApplicationsTable() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [applications, setApplications] = useState<SellerApplicationRow[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams({ page: String(page), limit: "5" });
        if (statusFilter) query.set("status", statusFilter);
        const payload = await apiRequest<{ data: { applications: SellerApplicationRow[] }; meta: PageMeta | null }>(
          `/api/admin/seller-applications?${query.toString()}`
        );
        if (cancelled) return;
        setApplications(payload.data.applications);
        setMeta(payload.meta);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load applications");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, page, reloadKey]);

  const approve = async (application: SellerApplicationRow) => {
    if (busyId) return;
    if (!window.confirm(`Approve "${application.storeName}" and grant Seller access to ${application.applicant.email ?? "this user"}?`)) return;
    setBusyId(application.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/seller-applications/${application.id}/approve`, { method: "PATCH" });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not approve application");
    } finally {
      setBusyId(null);
    }
  };

  const reject = async (application: SellerApplicationRow) => {
    if (busyId) return;
    const reason = window.prompt(`Rejection reason for "${application.storeName}" (required):`);
    if (!reason || reason.trim().length < 3) return;
    if (!window.confirm("Reject this application? The user will NOT receive Seller access.")) return;
    setBusyId(application.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/seller-applications/${application.id}/reject`, {
        method: "PATCH",
        body: { action: "reject", rejectionReason: reason.trim() },
      });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reject application");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          Status
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
            aria-label="Filter applications by status"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
        </label>
        {meta && <span className="text-xs text-muted-foreground">{meta.total} application{meta.total === 1 ? "" : "s"}</span>}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading applications…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && (
        <Table>
          <TableHead>
            <tr>
              <TableCell>Store</TableCell>
              <TableCell>Applicant</TableCell>
              <TableCell className="text-center">Status</TableCell>
              <TableCell className="text-right">Actions</TableCell>
            </tr>
          </TableHead>
          <TableBody>
            {applications.map((application) => (
              <TableRow key={application.id}>
                <TableCell className="max-w-64">
                  <span className="block font-medium">{application.storeName}</span>
                  <span className="block truncate text-xs text-muted-foreground">{application.storeDescription}</span>
                  <span className="text-xs text-muted-foreground">{new Date(application.createdAt).toLocaleDateString()}</span>
                </TableCell>
                <TableCell className="text-sm">
                  <span className="block">{application.applicant.name ?? "Unknown"}</span>
                  <span className="block text-xs text-muted-foreground">{application.applicant.email ?? ""} · {application.applicant.role ?? ""}</span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="status-badge">{application.status}</span>
                  {application.rejectionReason && <span className="block text-xs text-muted-foreground">{application.rejectionReason}</span>}
                </TableCell>
                <TableCell className="text-right">
                  {application.status === "pending" ? (
                    <span className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" disabled={busyId === application.id} onClick={() => void approve(application)}>Approve</Button>
                      <Button size="sm" variant="ghost" disabled={busyId === application.id} onClick={() => void reject(application)}>Reject</Button>
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">Reviewed</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {applications.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">No applications found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {meta && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>Prev</Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>Next</Button>
          </span>
        </div>
      )}
    </div>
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
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Seller applications</p>
                <SellerApplicationsTable />
              </FadeIn>
            </div>

            <div className="mt-8 space-y-4">
              <FadeIn>
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Review moderation</p>
                <ReviewModerationTable />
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
