"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { FadeIn } from "@/components/motion/fade-in";
import { RecommendationSection } from "@/components/recommendations/recommendation-section";
import { apiRequest } from "@/lib/api";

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

export default function Page() {
  const [products, setProducts] = useState<ProductCardModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const payload = await apiRequest<{ data: { products: RawProduct[] } }>("/api/products");
        setProducts(
          (payload.data?.products ?? []).map((product) => ({
            id: product._id,
            name: product.title,
            category: typeof product.category === "string" ? product.category : product.category?.name ?? "Digital",
            price: product.price,
            discountPrice: product.discountPrice ?? null,
            imageUrl: product.thumbnail,
            seller: product.seller,
          }))
        );
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-10 px-0 sm:px-4 lg:px-8">
        <FadeIn>
          <RecommendationSection title="AI-powered discovery" endpoint="/api/products/recommendations?limit=4" />
        </FadeIn>

        <FadeIn delay={0.1}>
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">Featured Products</p>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading products…</p>
          ) : products.length === 0 ? (
            <p className="text-sm text-muted-foreground">No products available yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </FadeIn>
      </div>
    </main>
  );
}
