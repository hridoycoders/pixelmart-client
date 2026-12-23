"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

interface SearchProduct {
  id: string;
  title: string;
  price: number;
  discountPrice?: number | null;
  thumbnail?: string;
  category?: string | null;
  seller?: string | null;
  rating?: number;
  reviewCount?: number;
  unitsSold?: number;
}

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

function EmptyState() {
  return (
    <div className="col-span-full text-center py-16 sm:py-24">
      <Search className="size-12 mx-auto mb-4 opacity-50" aria-hidden="true" />
      <p className="text-lg text-muted-foreground">No products found</p>
      <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters or search term.</p>
    </div>
  );
}

export default function ExplorePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const minRating = searchParams.get("minRating") ?? "";
  const fileType = searchParams.get("fileType") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [searchInput, setSearchInput] = useState(q);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    router.push(`/explore?${params.toString()}`);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { categories: CategoryOption[] } }>("/api/categories");
        if (!cancelled) setCategories(payload.data.categories);
      } catch {
        if (!cancelled) setCategories([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (category) params.set("category", category);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (minRating) params.set("minRating", minRating);
        if (fileType) params.set("fileType", fileType);
        params.set("sort", sort);
        params.set("page", String(page));
        const payload = await apiRequest<{ data: { products: SearchProduct[] }; meta: Meta }>(
          `/api/products/search?${params.toString()}`
        );
        if (cancelled) return;
        setProducts(payload.data.products);
        setMeta(payload.meta);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to fetch products");
        setProducts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q, category, minPrice, maxPrice, minRating, fileType, sort, page]);

  return (
    <main className="min-h-screen">
      <div className="border-b border-border/70 bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setParam("q", searchInput.trim());
            }}
          >
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search products or tags…"
                className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm"
                aria-label="Search products"
              />
            </div>
            <Button type="submit" size="sm">Search</Button>

            <select value={category} onChange={(e) => setParam("category", e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Category">
              <option value="">All categories</option>
              {categories.map((option) => (
                <option key={option.id} value={option.slug}>{option.name}</option>
              ))}
            </select>

            <select value={sort} onChange={(e) => setParam("sort", e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Sort">
              <option value="newest">Recently added</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="best_selling">Best Selling</option>
            </select>

            <input type="number" min={0} placeholder="Min price" defaultValue={minPrice} onBlur={(e) => setParam("minPrice", e.target.value)} className="w-24 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Minimum price (poisha)" />
            <input type="number" min={0} placeholder="Max price" defaultValue={maxPrice} onBlur={(e) => setParam("maxPrice", e.target.value)} className="w-24 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Maximum price (poisha)" />

            <select value={minRating} onChange={(e) => setParam("minRating", e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="Minimum rating">
              <option value="">Any rating</option>
              <option value="4">4+ stars</option>
              <option value="3">3+ stars</option>
              <option value="2">2+ stars</option>
              <option value="1">1+ star</option>
            </select>

            <input value={fileType} onChange={(e) => setParam("fileType", e.target.value)} placeholder="File type" className="w-24 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label="File type" />
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <FadeIn>
          <div className="flex items-center justify-between pt-4">
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              {q ? `Results for "${q}"` : "All products"}
            </p>
            {meta && <p className="text-xs text-muted-foreground">{meta.total} product{meta.total === 1 ? "" : "s"}</p>}
          </div>

          {loading && <p className="py-8 text-sm text-muted-foreground">Loading products…</p>}
          {error && <p className="py-8 text-sm text-destructive">{error}</p>}

          {!loading && !error && (
            products.length === 0 ? (
              <div className="grid grid-cols-1">
                <EmptyState />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      id: product.id,
                      name: product.title,
                      category: product.category ?? "Digital",
                      price: product.price,
                      discountPrice: product.discountPrice ?? null,
                      imageUrl: product.thumbnail,
                      seller: product.seller,
                      rating: product.rating,
                    }}
                  />
                ))}
              </div>
            )
          )}

          {meta && meta.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setParam("page", String(meta.page - 1))} disabled={!meta.hasPrevPage}>Prev</Button>
              <span className="text-sm text-muted-foreground">Page {meta.page} of {meta.totalPages}</span>
              <Button size="sm" variant="outline" onClick={() => setParam("page", String(meta.page + 1))} disabled={!meta.hasNextPage}>Next</Button>
            </div>
          )}
        </FadeIn>
      </div>
    </main>
  );
}
