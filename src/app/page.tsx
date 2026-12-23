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

interface Creator {
  storeName: string;
  productCount: number;
}

interface HomeReview {
  id: string;
  rating: number;
  content: string;
  author: string;
  productId: string;
  productTitle: string | null;
  createdAt: string;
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
  const [creators, setCreators] = useState<Creator[]>([]);
  const [reviews, setReviews] = useState<HomeReview[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [featuredPayload, trendingPayload, categoriesPayload, creatorsPayload, reviewsPayload] = await Promise.all([
          apiRequest<{ data: { products: RawProduct[] } }>("/api/products?limit=6"),
          apiRequest<{ data: { products: RawProduct[] } }>("/api/products/search?sort=best_selling&limit=4"),
          apiRequest<{ data: { categories: CategoryOption[] } }>("/api/categories"),
          apiRequest<{ data: { creators: Creator[] } }>("/api/discovery/creators?limit=4"),
          apiRequest<{ data: { reviews: HomeReview[] } }>("/api/discovery/reviews?limit=4"),
        ]);
        if (cancelled) return;
        setFeatured((featuredPayload.data?.products ?? []).slice(0, 6).map(mapProduct));
        setTrending((trendingPayload.data?.products ?? []).map(mapProduct));
        setCategories(categoriesPayload.data.categories);
        setCreators(creatorsPayload.data.creators);
        setReviews(reviewsPayload.data.reviews);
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

            <FadeIn delay={0.25}>
              <section aria-labelledby="creators-heading" className="space-y-3">
                <p id="creators-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Featured Creators</p>
                {creators.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No approved stores yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {creators.map((creator) => (
                      <div key={creator.storeName} className="rounded-xl border border-border bg-card p-4">
                        <p className="truncate font-medium text-foreground">{creator.storeName}</p>
                        <p className="text-xs text-muted-foreground">{creator.productCount} product{creator.productCount === 1 ? "" : "s"}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>

            <FadeIn delay={0.3}>
              <section aria-labelledby="home-reviews-heading" className="space-y-3">
                <p id="home-reviews-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Customer Reviews</p>
                {reviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No approved customer reviews yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {reviews.map((review) => (
                      <blockquote key={review.id} className="rounded-xl border border-border bg-card p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                            {[1, 2, 3, 4, 5].map((value) => (
                              <svg key={value} viewBox="0 0 20 20" className={value <= review.rating ? "size-3.5 fill-primary text-primary" : "size-3.5 text-muted-foreground"} aria-hidden="true">
                                <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.2 1 5.8L10 14.9l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
                              </svg>
                            ))}
                          </span>
                          <span className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="line-clamp-3 text-sm text-muted-foreground">&ldquo;{review.content}&rdquo;</p>
                        <footer className="text-xs text-muted-foreground">
                          {review.author}
                          {review.productTitle ? <> · <Link href={`/products/${review.productId}`} className="underline">{review.productTitle}</Link></> : null}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>
          </>
        )}
      </div>
    </main>
  );
}
