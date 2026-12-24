"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Download,
  MessageSquare,
  PackageOpen,
  Quote,
  Search,
  Shapes,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
} from "lucide-react";
import ProductCard, { type ProductCardModel } from "@/components/ProductCard";
import { FadeIn } from "@/components/motion/fade-in";
import { RecommendationSection } from "@/components/recommendations/recommendation-section";
import { PageContainer, SectionHeading } from "@/components/layout/page-shell";
import { Alert } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { RatingStars } from "@/components/ui/rating";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";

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

const STEPS = [
  {
    icon: Search,
    title: "Browse & choose",
    description: "Explore templates, plugins, design assets and more from independent creators.",
  },
  {
    icon: ShieldCheck,
    title: "Pay securely in BDT",
    description: "Checkout on the SSLCOMMERZ hosted page. Orders are marked paid only after server verification.",
  },
  {
    icon: Download,
    title: "Download instantly",
    description: "Paid buyers receive private files through short-lived signed download links.",
  },
];

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: "Secure BDT checkout",
    description: "Payments run through SSLCOMMERZ; PixelMart never sees your card or banking credentials.",
  },
  {
    icon: Download,
    title: "Private, instant downloads",
    description: "Files stay private and are delivered only to the buyer who owns the paid order.",
  },
  {
    icon: BadgeCheck,
    title: "Admin-reviewed creators",
    description: "Every seller application and product listing is reviewed before going live.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [featured, setFeatured] = useState<ProductCardModel[]>([]);
  const [trending, setTrending] = useState<ProductCardModel[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [reviews, setReviews] = useState<HomeReview[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);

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
  }, [reloadKey]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchInput.trim();
    router.push(query ? `/explore?q=${encodeURIComponent(query)}` : "/explore");
  };

  const retry = () => {
    setState("loading");
    setReloadKey((key) => key + 1);
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/70">
        <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="grid-pattern pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
          aria-hidden="true"
        />
        <PageContainer className="relative py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="space-y-6">
              <Badge variant="default" className="px-3 py-1">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Digital marketplace for independent creators
              </Badge>
              <h1 className="max-w-2xl font-display text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Discover digital products built by{" "}
                <span className="text-gradient">independent creators</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Templates, plugins, design assets and more - priced in BDT, paid securely through SSLCOMMERZ, and
                delivered instantly with private download links.
              </p>

              <form
                onSubmit={submitSearch}
                role="search"
                className="flex w-full max-w-xl flex-col gap-2 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    type="search"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder="Search templates, plugins, assets…"
                    className="h-12 pl-10 text-base"
                    aria-label="Search products"
                  />
                </div>
                <Button type="submit" size="lg" className="h-12 sm:px-6">
                  Search
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                <Button asChild size="lg">
                  <Link href="/explore">
                    Explore products
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/become-seller">
                    <Store className="size-4" aria-hidden="true" />
                    Become a seller
                  </Link>
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="surface relative z-10 p-5 sm:p-6">
                <p className="eyebrow">How PixelMart works</p>
                <ol className="mt-4 space-y-4">
                  {STEPS.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <li key={step.title} className="flex gap-3.5">
                        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                          <Icon className="size-5" aria-hidden="true" />
                          <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                            {index + 1}
                          </span>
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground">{step.title}</p>
                          <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div
                className="absolute -bottom-4 -right-3 z-0 hidden h-40 w-40 rounded-3xl bg-accent/50 blur-2xl sm:block"
                aria-hidden="true"
              />
              <div
                className="absolute -left-4 -top-4 z-0 hidden h-36 w-36 rounded-full bg-primary/25 blur-2xl sm:block"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {VALUE_PROPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex gap-3 rounded-2xl border border-border/80 bg-card/70 p-4 backdrop-blur"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </PageContainer>
      </section>

      <PageContainer className="space-y-12 sm:space-y-16">
        {state === "error" ? (
          <Alert
            tone="error"
            title="Could not load the marketplace right now"
            action={
              <Button variant="outline" size="sm" onClick={retry}>
                Retry
              </Button>
            }
          >
            Check your connection and try again, or{" "}
            <Link href="/explore" className="font-semibold underline underline-offset-4">
              browse the explore page
            </Link>
            .
          </Alert>
        ) : null}

        {state === "loading" ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-56" />
            </div>
            <ProductGridSkeleton count={6} />
          </div>
        ) : null}

        {state === "ready" ? (
          <>
            <FadeIn>
              <section aria-labelledby="featured-heading" className="space-y-5">
                <SectionHeading
                  id="featured-heading"
                  eyebrow="Featured"
                  title="Fresh on PixelMart"
                  description="Recently approved products from independent creators."
                  action={
                    <Button asChild variant="outline" size="sm">
                      <Link href="/explore">
                        Browse all
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  }
                />
                {featured.length === 0 ? (
                  <EmptyState
                    icon={PackageOpen}
                    title="No products available yet"
                    description="Approved products from creators will appear here. Check back soon or explore the marketplace."
                    action={
                      <Button asChild variant="outline">
                        <Link href="/explore">Open explore</Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>

            <FadeIn>
              <section aria-labelledby="trending-heading" className="space-y-5">
                <SectionHeading
                  id="trending-heading"
                  eyebrow="Trending"
                  title="Best-selling right now"
                  description="Products ranked by completed paid sales."
                />
                {trending.length === 0 ? (
                  <EmptyState
                    compact
                    icon={TrendingUp}
                    title="No trending products yet"
                    description="Once buyers start purchasing, best-selling products will appear here."
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {trending.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>

            <FadeIn>
              <section aria-labelledby="categories-heading" className="space-y-5">
                <SectionHeading
                  id="categories-heading"
                  eyebrow="Categories"
                  title="Browse by category"
                  description="Jump straight into the kind of digital product you need."
                />
                {categories.length === 0 ? (
                  <EmptyState
                    compact
                    icon={Shapes}
                    title="No categories available yet"
                    description="Categories will appear here once the catalog grows."
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/explore?category=${encodeURIComponent(category.slug)}`}
                        className="group flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-semibold text-foreground shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="truncate">{category.name}</span>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>

            <FadeIn>
              <RecommendationSection
                title="AI-powered discovery"
                endpoint="/api/products/recommendations?limit=4"
              />
            </FadeIn>

            <FadeIn>
              <section aria-labelledby="creators-heading" className="space-y-5">
                <SectionHeading
                  id="creators-heading"
                  eyebrow="Creators"
                  title="Featured creators"
                  description="Approved stores selling on PixelMart."
                  action={
                    <Button asChild variant="outline" size="sm">
                      <Link href="/become-seller">
                        <Store className="size-3.5" aria-hidden="true" />
                        Start selling
                      </Link>
                    </Button>
                  }
                />
                {creators.length === 0 ? (
                  <EmptyState
                    compact
                    icon={Store}
                    title="No approved creators yet"
                    description="Creator storefronts appear here once seller applications are approved."
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {creators.map((creator) => (
                      <div
                        key={creator.storeName}
                        className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-card"
                      >
                        <Avatar className="size-11">
                          <AvatarFallback>{initials(creator.storeName)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{creator.storeName}</p>
                          <p className="text-xs text-muted-foreground">
                            {creator.productCount} product{creator.productCount === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>

            <FadeIn>
              <section aria-labelledby="home-reviews-heading" className="space-y-5">
                <SectionHeading
                  id="home-reviews-heading"
                  eyebrow="Testimonials"
                  title="What buyers are saying"
                  description="Approved reviews from verified purchases."
                />
                {reviews.length === 0 ? (
                  <EmptyState
                    compact
                    icon={MessageSquare}
                    title="No approved customer reviews yet"
                    description="Reviews from verified buyers will appear here after moderation."
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {reviews.map((review) => (
                      <blockquote
                        key={review.id}
                        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <RatingStars value={review.rating} size="size-4" />
                          <Quote className="size-5 shrink-0 text-primary/25" aria-hidden="true" />
                        </div>
                        <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                          &ldquo;{review.content}&rdquo;
                        </p>
                        <footer className="mt-auto flex items-center gap-3 border-t border-border/70 pt-4">
                          <Avatar className="size-9">
                            <AvatarFallback>{initials(review.author)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground">{review.author}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {formatDate(review.createdAt)}
                              {review.productTitle ? (
                                <>
                                  {" · "}
                                  <Link
                                    href={`/products/${review.productId}`}
                                    className="font-medium text-primary underline-offset-4 hover:underline"
                                  >
                                    {review.productTitle}
                                  </Link>
                                </>
                              ) : null}
                            </p>
                          </div>
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                )}
              </section>
            </FadeIn>
          </>
        ) : null}

        <FadeIn>
          <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-card sm:p-10">
            <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-2.5">
                <p className="eyebrow">For creators</p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Ready to sell your digital work?
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Apply for a seller account, get reviewed by an admin, and manage your catalog, sales and
                  earnings from a dedicated creator dashboard.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild size="lg">
                  <Link href="/become-seller">
                    Become a seller
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/explore">Explore products</Link>
                </Button>
              </div>
            </div>
          </section>
        </FadeIn>
      </PageContainer>
    </>
  );
}
