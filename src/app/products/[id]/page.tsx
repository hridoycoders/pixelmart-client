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
