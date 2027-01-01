"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { PageContainer, PageHeader } from "@/components/layout/page-shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { apiRequest, formatBdt, parseBdtToPoisha } from "@/lib/api";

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

interface SearchResult {
  key: string;
  products: SearchProduct[];
  meta: Meta | null;
  error: string | null;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Recently added" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "best_selling", label: "Best Selling" },
  { value: "rating", label: "Highest Rated" },
];

const FILE_TYPES = ["pdf", "zip", "png", "jpg", "mp3", "mp4", "epub", "txt"];
const RATING_OPTIONS = ["4", "3", "2", "1"];

/** Poisha integer string -> BDT taka input value (e.g. "125050" -> "1250.5"). */
function poishaParamToTakaInput(value: string): string {
  if (!value) return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0) return "";
  return String(numeric / 100);
}

export default function ExplorePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const tag = searchParams.get("tag") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const minRating = searchParams.get("minRating") ?? "";
  const fileType = searchParams.get("fileType") ?? "";
  const sortParam = searchParams.get("sort") ?? "newest";
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam) ? sortParam : "newest";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [priceError, setPriceError] = useState<string | null>(null);

  const requestKey = [q, category, tag, minPrice, maxPrice, minRating, fileType, sort, page, reloadKey].join("|");

  const updateParams = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    const queryString = params.toString();
    router.push(queryString ? `/explore?${queryString}` : "/explore");
  };

  const setParam = (key: string, value: string) => {
    updateParams((params) => {
      if (value) params.set(key, value);
      else params.delete(key);
      if (key !== "page") params.delete("page");
    });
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
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (category) params.set("category", category);
        if (tag) params.set("tag", tag);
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
        setResult({
          key: requestKey,
          products: payload.data.products,
          meta: payload.meta ?? null,
          error: null,
        });
      } catch (err) {
        if (cancelled) return;
        setResult({
          key: requestKey,
          products: [],
          meta: null,
          error: err instanceof Error ? err.message : "Failed to fetch products",
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [requestKey, q, category, tag, minPrice, maxPrice, minRating, fileType, sort, page]);

  const current = result && result.key === requestKey ? result : null;
  const loading = !current;
  const error = current?.error ?? null;
  const products = current?.products ?? [];
  const meta = current?.meta ?? null;

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = String(data.get("q") ?? "").trim();
    setParam("q", value);
  };

  const submitTag = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = String(data.get("tag") ?? "").trim();
    setParam("tag", value);
  };

  const submitPriceRange = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const minRaw = String(data.get("minPrice") ?? "").trim();
    const maxRaw = String(data.get("maxPrice") ?? "").trim();

    const minPoisha = minRaw ? parseBdtToPoisha(minRaw) : null;
    const maxPoisha = maxRaw ? parseBdtToPoisha(maxRaw) : null;

    if (minRaw && minPoisha === null) {
      setPriceError("Enter a valid minimum price in BDT (for example 500 or 1250.50).");
      return;
    }
    if (maxRaw && maxPoisha === null) {
      setPriceError("Enter a valid maximum price in BDT (for example 2000 or 4999.99).");
      return;
    }
    if (minPoisha !== null && maxPoisha !== null && minPoisha > maxPoisha) {
      setPriceError("Minimum price cannot exceed maximum price.");
      return;
    }

    setPriceError(null);
    updateParams((params) => {
      if (minPoisha !== null) params.set("minPrice", String(minPoisha));
      else params.delete("minPrice");
      if (maxPoisha !== null) params.set("maxPrice", String(maxPoisha));
      else params.delete("maxPrice");
      params.delete("page");
    });
  };

  const removePriceRange = () => {
    setPriceError(null);
    updateParams((params) => {
      params.delete("minPrice");
      params.delete("maxPrice");
      params.delete("page");
    });
  };

  const categoryLabel = category
    ? categories.find((option) => option.slug === category)?.name ?? category
    : "";

  const minPriceNumber = Number(minPrice);
  const maxPriceNumber = Number(maxPrice);
  const hasMinPrice = Boolean(minPrice) && Number.isFinite(minPriceNumber);
  const hasMaxPrice = Boolean(maxPrice) && Number.isFinite(maxPriceNumber);

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (q) activeChips.push({ key: "q", label: `Search: “${q}”`, onRemove: () => setParam("q", "") });
  if (category) {
    activeChips.push({
      key: "category",
      label: `Category: ${categoryLabel}`,
      onRemove: () => setParam("category", ""),
    });
  }
  if (tag) {
    activeChips.push({
      key: "tag",
      label: `Tag: ${tag}`,
      onRemove: () => setParam("tag", ""),
    });
  }
  if (hasMinPrice) {
    activeChips.push({
      key: "minPrice",
      label: `Min: ${formatBdt(minPriceNumber)}`,
      onRemove: () => setParam("minPrice", ""),
    });
  }
  if (hasMaxPrice) {
    activeChips.push({
      key: "maxPrice",
      label: `Max: ${formatBdt(maxPriceNumber)}`,
      onRemove: () => setParam("maxPrice", ""),
    });
  }
  if (minRating) {
    activeChips.push({
      key: "minRating",
      label: `${minRating}+ stars`,
      onRemove: () => setParam("minRating", ""),
    });
  }
  if (fileType) {
    activeChips.push({
      key: "fileType",
      label: `File: ${fileType.toUpperCase()}`,
      onRemove: () => setParam("fileType", ""),
    });
  }

  const hasAnyFilter = activeChips.length > 0;
  const fileTypeOptions = fileType && !FILE_TYPES.includes(fileType) ? [fileType, ...FILE_TYPES] : FILE_TYPES;
  const safeMinRating = RATING_OPTIONS.includes(minRating) ? minRating : "";

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        eyebrow="Marketplace"
        title={q ? `Results for “${q}”` : "Explore digital products"}
        description="Search approved products from independent creators by title, tags, category, price in BDT, rating and file type."
        icon={Search}
      />

      <div className="surface space-y-4 p-4 sm:p-5">
        <form key={q} onSubmit={submitSearch} role="search" className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search products or tags…"
              className="h-11 pl-10"
              aria-label="Search products"
            />
          </div>
          <Button type="submit" size="lg" className="h-11 sm:px-6">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2 border-t border-border/70 pt-4">
          <SlidersHorizontal className="size-4 text-primary" aria-hidden="true" />
          <p className="text-sm font-semibold text-foreground">Filters</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-category" className="field-label">
              Category
            </label>
            <Select
              id="filter-category"
              value={category}
              onChange={(event) => setParam("category", event.target.value)}
              aria-label="Category"
            >
              <option value="">All categories</option>
              {categories.map((option) => (
                <option key={option.id} value={option.slug}>
                  {option.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="filter-sort" className="field-label">
              Sort by
            </label>
            <Select
              id="filter-sort"
              value={sort}
              onChange={(event) => setParam("sort", event.target.value)}
              aria-label="Sort"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="filter-rating" className="field-label">
              Minimum rating
            </label>
            <Select
              id="filter-rating"
              value={safeMinRating}
              onChange={(event) => setParam("minRating", event.target.value)}
              aria-label="Minimum rating"
            >
              <option value="">Any rating</option>
              <option value="4">4+ stars</option>
              <option value="3">3+ stars</option>
              <option value="2">2+ stars</option>
              <option value="1">1+ star</option>
            </Select>
          </div>

          <div>
            <label htmlFor="filter-file-type" className="field-label">
              File type
            </label>
            <Select
              id="filter-file-type"
              value={fileType}
              onChange={(event) => setParam("fileType", event.target.value)}
              aria-label="File type"
            >
              <option value="">Any file type</option>
              {fileTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type.toUpperCase()}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <form
          key={tag}
          onSubmit={submitTag}
          className="flex flex-col gap-2 border-t border-border/70 pt-4 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label htmlFor="filter-tag" className="field-label">
              Tag
            </label>
            <Input
              id="filter-tag"
              name="tag"
              defaultValue={tag}
              placeholder="Filter by exact tag (for example ui)"
              aria-label="Filter by tag"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="outline" className="flex-1 sm:flex-none">
              Apply tag
            </Button>
            {tag && (
              <Button type="button" variant="ghost" onClick={() => setParam("tag", "")}>
                Clear
              </Button>
            )}
          </div>
        </form>

        <form
          key={`${minPrice}-${maxPrice}`}
          onSubmit={submitPriceRange}
          className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-end"
        >
          <div className="grid flex-1 grid-cols-2 gap-3">
            <div>
              <label htmlFor="filter-min-price" className="field-label">
                Min price (BDT)
              </label>
              <Input
                id="filter-min-price"
                name="minPrice"
                type="text"
                inputMode="decimal"
                defaultValue={poishaParamToTakaInput(minPrice)}
                placeholder="e.g. 500"
                aria-label="Minimum price in BDT"
              />
            </div>
            <div>
              <label htmlFor="filter-max-price" className="field-label">
                Max price (BDT)
              </label>
              <Input
                id="filter-max-price"
                name="maxPrice"
                type="text"
                inputMode="decimal"
                defaultValue={poishaParamToTakaInput(maxPrice)}
                placeholder="e.g. 5000"
                aria-label="Maximum price in BDT"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="outline" className="flex-1 sm:flex-none">
              Apply price range
            </Button>
            {(hasMinPrice || hasMaxPrice) && (
              <Button type="button" variant="ghost" onClick={removePriceRange}>
                Clear
              </Button>
            )}
          </div>
        </form>

        {priceError ? <Alert tone="error">{priceError}</Alert> : null}

        {hasAnyFilter ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                aria-label={`Remove filter ${chip.label}`}
              >
                {chip.label}
                <X className="size-3" aria-hidden="true" />
              </button>
            ))}
            <Button asChild variant="link" size="sm" className="text-xs">
              <button type="button" onClick={() => router.push("/explore")}>
                <RotateCcw className="size-3" aria-hidden="true" />
                Clear all filters
              </button>
            </Button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {loading ? (
            "Loading products…"
          ) : meta ? (
            <>
              <span className="font-semibold text-foreground">{meta.total}</span> product
              {meta.total === 1 ? "" : "s"}
              {meta.total > 0 ? (
                <>
                  {" "}
                  · showing page {meta.page} of {meta.totalPages}
                </>
              ) : null}
            </>
          ) : (
            "Products"
          )}
        </p>
      </div>

      {loading ? <ProductGridSkeleton count={8} /> : null}

      {!loading && error ? (
        <Alert
          tone="error"
          title="Could not load products"
          action={
            <Button variant="outline" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : null}

      {!loading && !error && products.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No products found"
          description="Try adjusting your search term, price range or filters. New products are added as creators publish them."
          action={
            hasAnyFilter ? (
              <Button variant="outline" onClick={() => router.push("/explore")}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Clear all filters
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href="/">Back to home</Link>
              </Button>
            )
          }
        />
      ) : null}

      {!loading && !error && products.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
      ) : null}

      {!loading && !error && meta && meta.totalPages > 1 ? (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setParam("page", String(meta.page - 1))}
            disabled={!meta.hasPrevPage}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Button>
          <span className="rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
            Page <span className="font-semibold text-foreground">{meta.page}</span> of {meta.totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setParam("page", String(meta.page + 1))}
            disabled={!meta.hasNextPage}
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      ) : null}
    </PageContainer>
  );
}
