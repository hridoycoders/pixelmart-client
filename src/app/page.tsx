"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { RecommendationSection } from "@/components/recommendations/recommendation-section";
import { apiRequest } from "@/lib/api";
import { Search } from "lucide-react";

interface ProductCardModel {
  id: string;
  name: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string;
  seller?: string;
}

interface RawProduct {
  _id: string;
  title: string;
  thumbnail?: string;
  price: number;
  discountPrice?: number | null;
  seller?: string;
  category?: string | { name?: string };
}

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

function mapProduct(product: RawProduct): ProductCardModel {
  return {
    id: product._id,
    name: product.title,
    category: typeof product.category === "string" ? product.category : product.category?.name ?? "Digital",
    price: product.price,
    discountPrice: product.discountPrice ?? null,
    imageUrl: product.thumbnail,
    seller: product.seller,
  };
}

export default function Page() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [featured, setFeatured] = useState<ProductCardModel[]>([]);
  const [trending, setTrending] = useState<ProductCardModel[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [featuredPayload, trendingPayload, categoriesPayload] = await Promise.all([
          apiRequest<{ data: { products: RawProduct[] } }>("/api/products?limit=6"),
          apiRequest<{ data: { products: RawProduct[] } }>("/api/products/search?sort=best_selling&limit=4"),
          apiRequest<{ data: { categories: CategoryOption[] } }>("/api/categories"),
        ]);
        if (cancelled) return;
        setFeatured((featuredPayload.data?.products ?? []).slice(0, 6).map(mapProduct));
        setTrending((trendingPayload.data?.products ?? []).map(mapProduct));
        setCategories(categoriesPayload.data.categories);
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = searchInput.trim();
    router.push(query ? `/explore?q=${encodeURIComponent(query)}` : "/explore");
  };

  const renderGrid = (products: ProductCardModel[], emptyLabel: string) =>
    products.length === 0 ? (
      <p className="text-sm text-muted-foreground">{emptyLabel}</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    );

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-10 px-0 sm:px-4 lg:px-8">
        <FadeIn>
          <div className="space-y-3 rounded-2xl border border-border bg-card p-6 sm:p-10">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Discover digital products</h1>
            <p className="text-muted-foreground">Templates, plugins, design assets and more from independent creators.</p>
            <form onSubmit={submitSearch} className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search products…"
                  className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm"
                  aria-label="Search products"
                />
              </div>
              <Button type="submit">Search</Button>
            </form>
          </div>
        </FadeIn>

        {state === "loading" && <p className="text-sm text-muted-foreground">Loading marketplace…</p>}
        {state === "error" && (
          <p className="text-sm text-destructive">
            Could not load the marketplace right now. <Link href="/explore" className="underline">Browse all products</Link>
          </p>
        )}

        {state === "ready" && (
          <>
            <FadeIn delay={0.05}>
              <section aria-labelledby="featured-heading" className="space-y-3">
                <p id="featured-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Featured Products</p>
                {renderGrid(featured, "No products available yet.")}
              </section>
            </FadeIn>

            <FadeIn delay={0.1}>
              <section aria-labelledby="trending-heading" className="space-y-3">
                <p id="trending-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Trending Products</p>
                {renderGrid(trending, "No sales data yet - trending products will appear here.")}
              </section>
            </FadeIn>

            <FadeIn delay={0.15}>
              <section aria-labelledby="categories-heading" className="space-y-3">
                <p id="categories-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Browse by Category</p>
                {categories.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No categories available yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/explore?category=${encodeURIComponent(category.slug)}`}
                        className="rounded-full border border-border bg-card px-4 py-1.5 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>

            <FadeIn delay={0.2}>
              <RecommendationSection title="AI-powered discovery" endpoint="/api/products/recommendations?limit=4" />
            </FadeIn>
          </>
        )}
      </div>
    </main>
  );
}
