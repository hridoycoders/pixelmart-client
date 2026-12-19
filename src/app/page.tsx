"use client";

import { Sparkles, Download } from "lucide-react";
import { useState, useEffect } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { usePixelMartTheme } from "@/components/providers/theme-provider";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

export default function Page() {
  const { theme } = usePixelMartTheme();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`);
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(data.products);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setProducts([]);
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  if (loading || !products.length) {
    return null;
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">
            Featured Products
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </FadeIn>
      </div>
    </main>
  );
}