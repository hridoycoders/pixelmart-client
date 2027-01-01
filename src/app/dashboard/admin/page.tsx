"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Table, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { useRequireRole, useAuth } from "@/components/providers/auth-provider";
import { apiRequest, formatBdt } from "@/lib/api";

interface AdminStats {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  totalAdmins: number;
  blockedUsers: number;
  totalProducts: number;
  pendingProducts: number;
  totalOrders: number;
  paidOrders: number;
  completedPayments: number;
  pendingSellerApplications: number;
  verifiedGrossRevenue: number;
  verifiedPlatformCommission: number;
}

function AdminOverviewStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { stats: AdminStats } }>("/api/admin/stats");
        if (!cancelled) setStats(payload.data.stats);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load statistics");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!stats) return <p className="text-sm text-muted-foreground">Loading statistics…</p>;

  const cards: Array<{ label: string; value: string | number }> = [
    { label: "Total users", value: stats.totalUsers },
    { label: "Buyers", value: stats.totalBuyers },
    { label: "Sellers", value: stats.totalSellers },
    { label: "Admins", value: stats.totalAdmins },
    { label: "Blocked users", value: stats.blockedUsers },
    { label: "Products", value: stats.totalProducts },
    { label: "Pending products", value: stats.pendingProducts },
    { label: "Orders", value: stats.totalOrders },
    { label: "Paid orders", value: stats.paidOrders },
    { label: "Completed payments", value: stats.completedPayments },
    { label: "Pending seller applications", value: stats.pendingSellerApplications },
    { label: "Verified gross revenue", value: formatBdt(stats.verifiedGrossRevenue) },
    { label: "Verified platform commission", value: formatBdt(stats.verifiedPlatformCommission) },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <div key={card.label} className="bg-card border border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">{card.label}</p>
          <p className="text-2xl font-bold text-foreground">{card.value}</p>
        </div>
      ))}
    </div>
  );
}

interface AdminUserRow {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  isBlocked: boolean;
  createdAt?: string | null;
}

function UsersTable() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [role, setRole] = useState("");
  const [blocked, setBlocked] = useState("");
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
        const query = new URLSearchParams({ page: String(page), limit: "8" });
        if (search) query.set("search", search);
        if (role) query.set("role", role);
        if (blocked) query.set("blocked", blocked);
        const payload = await apiRequest<{ data: { users: AdminUserRow[] }; meta: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } }>(
          `/api/admin/users?${query.toString()}`
        );
        if (cancelled) return;
        setUsers(payload.data.users);
        setMeta(payload.meta);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load users");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, search, role, blocked, reloadKey]);

  const toggleBlock = async (user: AdminUserRow) => {
    if (busyId) return;
    const action = user.isBlocked ? "unblock" : "block";
    if (!window.confirm(`${action === "block" ? "Block" : "Unblock"} ${user.email ?? user.id}?`)) return;
    setBusyId(user.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/users/${user.id}/${action}`, { method: "PATCH" });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not ${action} user`);
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = async (user: AdminUserRow, newRole: string) => {
    if (busyId || newRole === user.role) return;
    if (!window.confirm(`Change ${user.email ?? user.id} from "${user.role}" to "${newRole}"?`)) return;
    setBusyId(user.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/users/${user.id}/role`, { method: "PATCH", body: { role: newRole } });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change role");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setPage(1);
              setSearch(searchInput.trim());
            }
          }}
          placeholder="Search name or email"
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
          aria-label="Search users"
        />
        <Button size="sm" variant="outline" onClick={() => { setPage(1); setSearch(searchInput.trim()); }}>Search</Button>
        <select value={role} onChange={(e) => { setPage(1); setRole(e.target.value); }} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="buyer">Buyer</option>
          <option value="seller">Seller</option>
          <option value="admin">Admin</option>
        </select>
        <select value={blocked} onChange={(e) => { setPage(1); setBlocked(e.target.value); }} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Filter by blocked status">
          <option value="">Any status</option>
          <option value="false">Active</option>
          <option value="true">Blocked</option>
        </select>
        {meta && <span className="text-xs text-muted-foreground">{meta.total} user{meta.total === 1 ? "" : "s"}</span>}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading users…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && (
        <Table>
          <TableHead>
            <tr>
              <TableCell>User</TableCell>
              <TableCell className="text-center">Role</TableCell>
              <TableCell className="text-center">Status</TableCell>
              <TableCell className="text-right">Actions</TableCell>
            </tr>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <span className="block font-medium text-foreground">{user.name ?? "Unnamed"}</span>
                  <span className="block text-xs text-muted-foreground">{user.email ?? user.id}</span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="status-badge">{user.role}</span>
                </TableCell>
                <TableCell className="text-center">
                  <span className={user.isBlocked ? "text-xs text-destructive" : "text-xs text-emerald-600 dark:text-emerald-400"}>
                    {user.isBlocked ? "Blocked" : "Active"}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="flex flex-wrap items-center justify-end gap-1">
                    <select
                      value={user.role}
                      onChange={(e) => void changeRole(user, e.target.value)}
                      disabled={busyId === user.id || user.id === currentUser?.id}
                      className="rounded-lg border border-border bg-background px-1.5 py-1 text-xs"
                      aria-label={`Change role for ${user.email ?? user.id}`}
                      title={user.id === currentUser?.id ? "You cannot change your own role" : "Change role"}
                    >
                      <option value="buyer">buyer</option>
                      <option value="seller">seller</option>
                      <option value="admin">admin</option>
                    </select>
                    <Button size="sm" variant="outline" disabled={busyId === user.id} onClick={() => void toggleBlock(user)}>
                      {user.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  </span>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">No users found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {meta && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
              Prev
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
              Next
            </Button>
          </span>
        </div>
      )}
    </div>
  );
}

interface AdminPaymentRow {
  id: string;
  orderId: string | null;
  amount: number;
  currency: string;
  paymentStatus: string;
  gatewayStatus: string | null;
  gateway: string | null;
  transactionId: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

function PaymentsTable() {
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams({ page: String(page), limit: "8" });
        if (status) query.set("status", status);
        if (search) query.set("search", search);
        const payload = await apiRequest<{ data: { payments: AdminPaymentRow[] }; meta: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } }>(
          `/api/admin/payments?${query.toString()}`
        );
        if (cancelled) return;
        setPayments(payload.data.payments);
        setMeta(payload.meta);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load payments");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, status, search]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setPage(1);
              setSearch(searchInput.trim());
            }
          }}
          placeholder="Transaction ID or order ID"
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
          aria-label="Search payments"
        />
        <Button size="sm" variant="outline" onClick={() => { setPage(1); setSearch(searchInput.trim()); }}>Search</Button>
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Filter payments by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        {meta && <span className="text-xs text-muted-foreground">{meta.total} payment{meta.total === 1 ? "" : "s"}</span>}
      </div>

      <p className="text-xs text-muted-foreground">
        Read-only: payments are completed only by verified SSLCOMMERZ server-side validation.
      </p>

      {loading && <p className="text-sm text-muted-foreground">Loading payments…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && (
        <Table>
          <TableHead>
            <tr>
              <TableCell>Payment</TableCell>
              <TableCell className="text-center">Gateway</TableCell>
              <TableCell className="text-center">Status</TableCell>
              <TableCell className="text-right">Amount</TableCell>
              <TableCell className="text-right">Created</TableCell>
            </tr>
          </TableHead>
          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>
                  <span className="block font-mono text-xs">{payment.id.slice(-10)}</span>
                  <span className="block text-xs text-muted-foreground">order {payment.orderId?.slice(-10) ?? "—"}</span>
                  {payment.transactionId && <span className="block text-xs text-muted-foreground">txn {payment.transactionId}</span>}
                </TableCell>
                <TableCell className="text-center text-xs">{payment.gateway ?? "—"}</TableCell>
                <TableCell className="text-center">
                  <span className="status-badge">{payment.paymentStatus}</span>
                  {payment.gatewayStatus && payment.gatewayStatus !== payment.paymentStatus && (
                    <span className="block text-xs text-muted-foreground">gateway: {payment.gatewayStatus}</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {formatBdt(payment.amount)} <span className="text-xs text-muted-foreground">{payment.currency}</span>
                </TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">{new Date(payment.createdAt).toLocaleString()}</TableCell>
              </TableRow>
            ))}
            {payments.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">No payments found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {meta && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
              Prev
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
              Next
            </Button>
          </span>
        </div>
      )}
    </div>
  );
}

interface AdminReviewRow {
  id: string;
  productId: string;
  productTitle: string | null;
  author: string;
  rating: number;
  content?: string;
  moderationStatus: "pending" | "approved" | "rejected";
  moderationReason?: string | null;
  verifiedPurchase: boolean;
  createdAt: string;
}

function ReviewModerationTable() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } | null>(null);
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
        const payload = await apiRequest<{ data: { reviews: AdminReviewRow[] }; meta: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } }>(
          `/api/admin/reviews?${query.toString()}`
        );
        if (cancelled) return;
        setReviews(payload.data.reviews);
        setMeta(payload.meta);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load reviews");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, page, reloadKey]);

  const [moderationReason, setModerationReason] = useState("");

  const moderate = async (reviewId: string, moderationStatus: "approved" | "rejected" | "pending") => {
    if (busyId) return;
    // A reason is required when rejecting or hiding a review (validated by backend Zod schema min 3 chars).
    let reason: string | undefined;
    if (moderationStatus !== "approved") {
      if (!moderationReason || moderationReason.trim().length < 3) {
        setError("A moderation reason is required (minimum 3 characters)");
        return;
      }
      reason = moderationReason;
      setError(null);
    }
    setBusyId(reviewId);
    setError(null);
    try {
      await apiRequest(`/api/admin/reviews/${reviewId}/moderate`, {
        method: "PATCH",
        body: { moderationStatus, ...(reason ? { reason } : {}) },
      });
      setReloadKey((key) => key + 1);
      setModerationReason("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not moderate review");
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectClick = (reviewId: string) => {
    setModerationReason("");
    if (!window.confirm("Reject this review and provide a moderation reason?")) return;
    // Show input for reason
    const reason = window.prompt("Enter moderation reason (minimum 3 characters):");
    if (reason === null || reason.trim().length < 3) {
      setError("Reason is required and must be at least 3 characters.");
      return;
    }
    setModerationReason(reason);
    moderate(reviewId, "rejected");
  };

  const handleHideClick = (reviewId: string) => {
    setModerationReason("");
    if (!window.confirm("Hide this review and provide a moderation reason?")) return;
    const reason = window.prompt("Enter moderation reason (minimum 3 characters):");
    if (reason === null || reason.trim().length < 3) {
      setError("Reason is required and must be at least 3 characters.");
      return;
    }
    setModerationReason(reason);
    moderate(reviewId, "pending");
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
                  {review.moderationReason && (
                    <span className="block max-w-32 truncate text-xs text-muted-foreground" title={review.moderationReason}>{review.moderationReason}</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <span className="flex justify-end gap-1">
                    <Button size="sm" variant="outline" disabled={busyId === review.id} onClick={() => void moderate(review.id, "approved")}>Approve</Button>
                    <Button size="sm" variant="outline" disabled={busyId === review.id} onClick={() => handleRejectClick(review.id)}>Reject</Button>
                    <Button size="sm" variant="ghost" disabled={busyId === review.id} onClick={() => handleHideClick(review.id)}>Hide</Button>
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
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
              Prev
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
              Next
            </Button>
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
  const [meta, setMeta] = useState<{ page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } | null>(null);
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
        const payload = await apiRequest<{ data: { applications: SellerApplicationRow[] }; meta: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } }>(
          `/api/admin/seller-applications?${query.toString()}`
        );
        if (cancelled) return;
        setApplications(payload.data.applications);
        setMeta(payload.meta);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load applications");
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
    if (!window.confirm("Reject this application? The user will NOT receive Seller access.")) return;
    const rejectionReason = window.prompt("Enter rejection reason (minimum 3 characters):");
    if (rejectionReason === null || rejectionReason.trim().length < 3) {
      setError("A rejection reason of at least 3 characters is required.");
      return;
    }
    setBusyId(application.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/seller-applications/${application.id}/reject`, {
        method: "PATCH",
        body: { action: "reject", rejectionReason: rejectionReason.trim() },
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
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
              Prev
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
              Next
            </Button>
          </span>
        </div>
      )}
    </div>
  );
}

interface AdminProductRow {
  id: string;
  title: string | null;
  seller: string | null;
  category: string | null;
  price: number;
  discountPrice?: number | null;
  approvalStatus: string;
  rejectionReason?: string | null;
  fileType?: string | null;
  fileSize?: string | null;
  active: boolean;
  createdAt: string;
}

function ProductsTable() {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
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
        const query = new URLSearchParams({ page: String(page), limit: "8" });
        if (status) query.set("status", status);
        if (search) query.set("search", search);
        const payload = await apiRequest<{ data: { products: AdminProductRow[] }; meta: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } }>(
          `/api/admin/products?${query.toString()}`
        );
        if (cancelled) return;
        setProducts(payload.data.products);
        setMeta(payload.meta);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load products");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, status, search, reloadKey]);

  const handleApprove = async (product: AdminProductRow) => {
    if (busyId) return;
    if (!window.confirm(`Approve product "${product.title ?? product.id}"?`)) return;
    setBusyId(product.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/products/${product.id}/approve`, { method: "PATCH" });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not approve product");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (product: AdminProductRow) => {
    if (busyId) return;
    if (!window.confirm(`Reject product "${product.title ?? product.id}"?`)) return;
    const reason = window.prompt("Enter rejection reason (minimum 3 characters):");
    if (reason === null || reason.trim().length < 3) {
      setError("A rejection reason of at least 3 characters is required.");
      return;
    }
    setBusyId(product.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/products/${product.id}/reject`, {
        method: "PATCH",
        body: { reason: reason.trim() },
      });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reject product");
    } finally {
      setBusyId(null);
    }
  };

  const handleSuspend = async (product: AdminProductRow) => {
    if (busyId) return;
    if (!window.confirm(`Suspend product "${product.title ?? product.id}"?`)) return;
    setBusyId(product.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/products/${product.id}/suspend`, { method: "PATCH" });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not suspend product");
    } finally {
      setBusyId(null);
    }
  };

  const handleReactivate = async (product: AdminProductRow) => {
    if (busyId) return;
    if (!window.confirm(`Reactivate product "${product.title ?? product.id}"?`)) return;
    setBusyId(product.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/products/${product.id}/reactivate`, { method: "PATCH" });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reactivate product");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setPage(1);
              setSearch(searchInput.trim());
            }
          }}
          placeholder="Search by title or category"
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
          aria-label="Search products"
        />
        <Button size="sm" variant="outline" onClick={() => { setPage(1); setSearch(searchInput.trim()); }}>Search</Button>
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </select>
        {meta && <span className="text-xs text-muted-foreground">{meta.total} product{meta.total === 1 ? "" : "s"}</span>}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading products…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && (
        <Table>
          <TableHead>
            <tr>
              <TableCell>Title</TableCell>
              <TableCell className="text-center">Seller</TableCell>
              <TableCell className="text-center">Category</TableCell>
              <TableCell className="text-right">Price</TableCell>
              <TableCell className="text-center">Status</TableCell>
              <TableCell className="text-right">Actions</TableCell>
            </tr>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <span className="block font-medium text-foreground">{product.title ?? "Unnamed"}</span>
                  <span className="block text-xs text-muted-foreground">{product.category ?? "—"}</span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="block text-xs text-muted-foreground">{product.seller ?? "—"}</span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="font-medium text-foreground">{formatBdt(product.price)}</span>
                </TableCell>
                <TableCell className="text-center">
                  <span className={product.approvalStatus === "approved" ? "text-xs text-emerald-600" : product.approvalStatus === "rejected" ? "text-xs text-destructive" : product.approvalStatus === "suspended" ? "text-xs text-amber-600" : "text-xs text-muted-foreground"}>
                    {product.approvalStatus}
                  </span>
                  {product.rejectionReason && (
                    <span className="block max-w-40 truncate text-xs text-muted-foreground" title={product.rejectionReason}>
                      {product.rejectionReason}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <span className="flex flex-wrap items-center justify-end gap-1">
                    {product.approvalStatus !== "approved" && (
                      <Button size="sm" variant="outline" disabled={busyId === product.id} onClick={() => void handleApprove(product)}>
                        Approve
                      </Button>
                    )}
                    {product.approvalStatus !== "rejected" && (
                      <Button size="sm" variant="outline" disabled={busyId === product.id} onClick={() => void handleReject(product)}>
                        Reject
                      </Button>
                    )}
                    {product.active !== false && (
                      <Button size="sm" variant="outline" disabled={busyId === product.id} onClick={() => void handleSuspend(product)}>
                        Suspend
                      </Button>
                    )}
                    {product.active !== true && (
                      <Button size="sm" variant="outline" disabled={busyId === product.id} onClick={() => void handleReactivate(product)}>
                        Reactivate
                      </Button>
                    )}
                  </span>
                </TableCell>
              </TableRow>
            ))}
            {products.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">No products found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {meta && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
              Prev
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
              Next
            </Button>
          </span>
        </div>
      )}
    </div>
  );
}

interface AdminOrderRow {
  id: string;
  buyer: string | null;
  total: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

function OrdersTable() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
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
        const query = new URLSearchParams({ page: String(page), limit: "8" });
        if (status) query.set("status", status);
        if (paymentStatus) query.set("paymentStatus", paymentStatus);
        if (search) query.set("search", search);
        const payload = await apiRequest<{ data: { orders: AdminOrderRow[] }; meta: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } }>(
          `/api/admin/orders?${query.toString()}`
        );
        if (cancelled) return;
        setOrders(payload.data.orders);
        setMeta(payload.meta);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load orders");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, status, paymentStatus, search, reloadKey]);

  const handleOrderDetails = (orderId: string) => {
    window.alert(`Order ${orderId} details`);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setPage(1);
              setSearch(searchInput.trim());
            }
          }}
          placeholder="Search by order ID or buyer"
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
          aria-label="Search orders"
        />
        <Button size="sm" variant="outline" onClick={() => { setPage(1); setSearch(searchInput.trim()); }}>Search</Button>
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Filter by order status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={paymentStatus} onChange={(e) => { setPage(1); setPaymentStatus(e.target.value); }} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Filter by payment status">
          <option value="">All payment statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        {meta && <span className="text-xs text-muted-foreground">{meta.total} order{meta.total === 1 ? "" : "s"}</span>}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading orders…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && (
        <Table>
          <TableHead>
            <tr>
              <TableCell>Order</TableCell>
              <TableCell className="text-center">Buyer</TableCell>
              <TableCell className="text-center">Total</TableCell>
              <TableCell className="text-center">Payment Status</TableCell>
              <TableCell className="text-center">Order Status</TableCell>
              <TableCell className="text-right">Actions</TableCell>
            </tr>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <span className="block font-mono text-xs">{order.id.slice(-10)}</span>
                  <span className="block text-xs text-muted-foreground">#${order.id}</span>
                </TableCell>
                <TableCell>
                  <span className="block text-xs text-muted-foreground">{order.buyer ?? "—"}</span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="font-medium text-foreground">{formatBdt(order.total)}</span>
                </TableCell>
                <TableCell className="text-center">
                  <span className={order.paymentStatus === "completed" ? "text-xs text-emerald-600" : order.paymentStatus === "failed" ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                    {order.paymentStatus}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <span className={order.orderStatus === "pending" ? "text-xs text-muted-foreground" : order.orderStatus === "confirmed" ? "text-xs text-blue-600" : order.orderStatus === "shipped" ? "text-xs text-amber-600" : order.orderStatus === "delivered" ? "text-xs text-emerald-600" : "text-xs text-destructive"}>
                    {order.orderStatus}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" disabled={busyId === order.id} onClick={() => void handleOrderDetails(order.id)}>
                    Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">No orders found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {meta && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {meta.page} of {meta.totalPages}</span>
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
              Prev
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
              Next
            </Button>
          </span>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { isPending: authPending, authorized } = useRequireRole(["admin"]);

  if (authPending || !authorized) return null;

  return (
    <DashboardShell role="admin">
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
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Payments</p>
                <PaymentsTable />
              </FadeIn>
            </div>

            <div className="mt-8 space-y-4">
              <FadeIn>
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Orders</p>
                <OrdersTable />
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
                <ProductsTable />
              </FadeIn>
            </div>
          </div>
        </FadeIn>
      </main>
    </DashboardShell>
  );
}