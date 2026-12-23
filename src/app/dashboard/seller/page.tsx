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

function SellerOverviewStats() {
  const { theme } = usePixelMartTheme();
  const [stats, setStats] = useState({
    totalProducts: 0,
    approvedProducts: 0,
    pendingProducts: 0,
    rejectedProducts: 0,
    totalSales: 0,
    estimatedEarnings: 0,
    averageRating: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/seller/stats`);
        if (!res.ok) throw new Error("Failed to fetch stats");
        const data = await res.json();
        setStats(data.stats);
      } catch (err) {
        console.error("Failed to fetch seller stats:", err);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Total Products</p>
        <p className="text-2xl font-bold text-foreground">{stats.totalProducts}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Approved</p>
        <p className="text-2xl font-bold text-green-500">{stats.approvedProducts}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Pending</p>
        <p className="text-2xl font-bold text-warning">{stats.pendingProducts}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Rejected</p>
        <p className="text-2xl font-bold text-destructive">{stats.rejectedProducts}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Total Sales</p>
        <p className="text-2xl font-bold text-primary">{stats.totalSales}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Estimated Earnings</p>
        <p className="text-2xl font-bold text-lime-accent">${stats.estimatedEarnings}</p>
      </div>
      <div className="bg-card border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Avg Rating</p>
        <p className="text-2xl font-bold text-primary">{stats.averageRating.toFixed(1)}/5</p>
      </div>
    </div>
  );
}

interface SellerProductRow {
  id?: string;
  title?: string;
  name?: string;
  price?: number;
  approvalStatus?: string;
  active?: boolean;
  imageUrl?: string;
  category?: string;
  status?: string;
  totalSales?: number;
}

function SellerProductsTable() {
  const [products, setProducts] = useState<SellerProductRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/seller/products`);
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(data.products);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  if (loading) {
    return <p className="text-muted-foreground">Loading productsâ€¦</p>;
  }

  return (
    <Table>
      <TableHead>
        <tr>
          <TableCell className="w-32">Product Name</TableCell>
          <TableCell className="text-center">Category</TableCell>
          <TableCell className="text-right">Price</TableCell>
          <TableCell className="text-center">Status</TableCell>
          <TableCell className="text-right">Total Sales</TableCell>
        </tr>
      </TableHead>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell>
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-6 h-6 rounded-sm object-cover mr-2"
                loading="lazy"
              />
              <span className="truncate line-clamp-2">{product.name}</span>
            </TableCell>
            <TableCell className="text-center">{product.category}</TableCell>
            <TableCell className="text-right">{`$${product.price}`}</TableCell>
            <TableCell className="text-center">
              {product.status === "approved" && (
                <span className="status-badge approved">Approved</span>
              )}
              {product.status === "pending" && (
                <span className="status-badge pending">Pending</span>
              )}
              {product.status === "rejected" && (
                <span className="status-badge rejected">Rejected</span>
              )}
            </TableCell>
            <TableCell className="text-right">{product.totalSales || 0}</TableCell>
          </TableRow>
        ))}
        {products.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              No products listed yet.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export default function SellerDashboard() {
  const { isPending: authPending, authorized } = useRequireRole(["seller"]);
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
            <SellerOverviewStats />

            <div className="mt-8 space-y-4">
              <FadeIn>
                <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">My Products</p>
                <SellerProductsTable />
              </FadeIn>
            </div>
          </div>
        </FadeIn>
      </main>
    </div>
  );
}
