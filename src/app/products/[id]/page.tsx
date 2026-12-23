"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FadeIn } from "@/components/motion/fade-in";
import { RecommendationSection } from "@/components/recommendations/recommendation-section";
import { ProductReviews } from "@/components/reviews/product-reviews";
import { ApiError, apiRequest, formatBdt } from "@/lib/api";

interface Product {
  id: string;
  title: string;
  shortDescription?: string;
  description?: string;
  price: number;
  discountPrice?: number | null;
  thumbnail?: string;
  seller?: string;
}

interface ProductImageData {
  thumbnail: { url: string; expiresAt: string } | null;
  previews: Array<{ index: number; url: string; expiresAt: string }>;
  placeholder: string;
}

/**
 * Secure image gallery: signed URLs are fetched from the API on mount and
 * never persisted. Expired/broken images fall back to the placeholder.
 */
function ProductImages({ productId }: { productId: string }) {
  const [images, setImages] = useState<ProductImageData | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { images: ProductImageData } }>(`/api/products/${productId}/images`);
        if (!cancelled) setImages(payload.data.images);
      } catch {
        if (!cancelled) setImages(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const placeholder = images?.placeholder ?? "/placeholder-thumbnail.svg";
  const mainUrl = images?.thumbnail?.url ?? placeholder;

  return (
    <div className="space-y-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- signed remote image */}
      <img
        src={mainUrl}
        alt=""
        className="h-56 w-full rounded-xl object-cover sm:h-72"
        onError={(event) => {
          if (!event.currentTarget.src.endsWith(placeholder)) event.currentTarget.src = placeholder;
        }}
      />
      {images && images.previews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.previews.map((preview) => (
            // eslint-disable-next-line @next/next/no-img-element -- signed remote image
            <img
              key={preview.index}
              src={preview.url}
              alt={`Preview ${preview.index + 1}`}
              className="h-16 w-16 rounded-lg object-cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const productId = typeof params?.id === "string" ? params.id : "";

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const payload = await apiRequest<{ data: { product: Product } }>(`/api/products/${productId}`);
        if (!cancelled) setProduct(payload.data?.product ?? null);
      } catch (err) {
        if (cancelled) return;
        setProduct(null);
        setError(err instanceof ApiError && err.status === 404 ? "Product not found" : "Could not load this product");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading product…</p>
        ) : error || !product ? (
          <p className="text-sm text-destructive">{error || "Product not found"}</p>
        ) : (
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>{product.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ProductImages productId={productId} />
                {product.shortDescription && <p className="text-sm text-muted-foreground">{product.shortDescription}</p>}
                <p className="text-xl font-semibold text-primary">{formatBdt(product.price)}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="lg" className="bg-primary text-primary-foreground">
                    Purchase Now
                  </Button>
                  <p className="text-xs text-muted-foreground">Guests can view details. Login to purchase.</p>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        )}

        {productId && (
          <FadeIn delay={0.1}>
            <ProductReviews productId={productId} />
          </FadeIn>
        )}

        {productId && (
          <FadeIn delay={0.1}>
            <RecommendationSection title="Related products" endpoint={`/api/products/${productId}/recommendations?limit=4`} />
          </FadeIn>
        )}
      </div>
    </main>
  );
}
