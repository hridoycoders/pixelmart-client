"use client";

import { Star } from "lucide-react";
import { apiBaseUrl } from "@/lib/site";

interface ProductCardModel {
  id: string;
  name: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string;
  seller?: string | null;
  rating?: number;
  totalSales?: number;
}

const PLACEHOLDER = "/placeholder-thumbnail.svg";

function ProductCard({ product }: { product: ProductCardModel }) {
  // Images are served through the API proxy, which redirects to a short-lived
  // presigned URL for private objects (no keys or credentials in the browser).
  const imageSrc = product.id
    ? `${apiBaseUrl}/api/products/${product.id}/image/thumbnail`
    : product.imageUrl || PLACEHOLDER;

  return (
    <article
      className="product-card group hover:shadow-sm hover:border-primary/20 transition-all"
    >
      <a href={`/products/${product.id}`} className="group-hover:opacity-90 transition-opacity">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote/redirected product image */}
        <img
          src={imageSrc}
          alt={product.name}
          className="product-img w-full h-48 object-cover border-b border-border/25"
          loading="lazy"
          onError={(event) => {
            // Missing or expired image: show the placeholder instead of a broken icon.
            if (!event.currentTarget.src.endsWith(PLACEHOLDER)) {
              event.currentTarget.src = PLACEHOLDER;
            }
          }}
        />
        <div className="p-3">
          <p
            className="product-card-name truncate line-clamp-2"
            style={{ lineHeight: 1.4 }}
          >
            {product.name}
          </p>
          <p className="product-card-meta">{product.category}</p>
          {product.totalSales && (
            <p className="product-card-meta">
              <Star className="size-3.5 filled" aria-hidden="true" /> {product.totalSales}
            </p>
          )}
          {product.rating && (
            <p className="product-card-rating">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={i < product.rating! ? "size-3.5 filled" : "size-3.5 empty"}
                  aria-hidden="true"
                />
              ))}
              {product.rating.toFixed(1)}
            </p>
          )}
          <p className="product-card-price">
            {product.discountPrice
              ? (
                <>
                  <span className="product-card-old-price">${product.price}</span>
                  <span className="font-medium">${product.discountPrice}</span>
                </>
              )
              : (
                <span className="font-medium">${product.price}</span>
              )}
          </p>
          <p className="product-card-meta">{product.seller}</p>
        </div>
      </a>
    </article>
  );
}

export default ProductCard;
