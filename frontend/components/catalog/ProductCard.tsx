"use client";

import Image from "next/image";
import Link from "next/link";
import { Product, DIETARY_LABELS } from "@/types/catalog";
import StarRating from "@/components/ui/StarRating";
import Badge from "@/components/ui/Badge";

const P = {
  card:    "#2D0C19",
  borderL: "#4B1A2F",
  borderM: "#64263E",
  muted:   "#C59BA8",
  head:    "#FFF6F8",
  rose:    "#D15A7B",
  gold:    "#B9653F",
  cream:   "#FFF6F8",
  bg:      "#4B1A2F",
};

interface ProductCardProps {
  product: Product;
  onWishlistToggle?: (product: Product) => void;
  isWishlisted?: boolean;
  onImageClick?: (product: Product) => void;
  priority?: boolean;
}

export default function ProductCard({ product, onWishlistToggle, isWishlisted = false, onImageClick, priority = false }: ProductCardProps) {
  const hasDiscount = product.discount_price !== null && parseFloat(product.discount_price) < parseFloat(product.price);
  const discountPct = hasDiscount
    ? Math.round(((parseFloat(product.price) - parseFloat(product.discount_price!)) / parseFloat(product.price)) * 100)
    : 0;

  return (
    <div className="flex flex-col group">
      {/* Image Card */}
      <div className="rounded-2xl overflow-hidden transition-shadow hover:shadow-lg mb-3"
        style={{ background: P.card, border: `1px solid ${P.borderL}` }}>
        <div className="relative aspect-square overflow-hidden w-full" style={{ background: P.bg }}>
          <button
            type="button"
            onClick={() => onImageClick?.(product)}
            aria-label={`View ${product.name}`}
            className="absolute inset-0 block h-full w-full cursor-pointer overflow-hidden p-0 text-left"
          >
            {product.image ? (
              <Image src={product.image} alt={product.name} fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                priority={priority}
                quality={75}
                loading={priority ? "eager" : "lazy"} />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl">🧁</div>
            )}
          </button>
          {hasDiscount && (
            <span className="pointer-events-none absolute top-2 left-2 text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ background: P.gold, color: P.cream }}>-{discountPct}%</span>
          )}
          {!product.in_stock && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{ background: "rgba(26,7,16,0.80)" }}>
              <span className="text-xs font-semibold px-3 py-1 rounded-full"
                style={{ background: P.gold, color: P.cream }}>Out of stock</span>
            </div>
          )}
          {onWishlistToggle && (
            <button type="button" onClick={() => onWishlistToggle(product)}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className="absolute top-2 right-2 z-10 p-1.5 rounded-full shadow hover:scale-110 transition-transform"
              style={{ background: "rgba(45,12,25,0.9)" }}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                style={{ color: isWishlisted ? P.rose : P.muted, fill: isWishlisted ? P.rose : "none" }}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Product Info - Outside Image */}
      <div className="flex items-start justify-between gap-2">
        <Link href={`/products/${product.slug}`} className="flex-1">
          <h3 className="font-semibold text-lg leading-snug transition-colors hover:text-[#D15A7B]"
            style={{ color: P.head }}>{product.name}</h3>
        </Link>
        <div className="flex flex-col items-end shrink-0">
          <span className="text-lg font-bold whitespace-nowrap" style={{ color: P.head }}>
            Rs. {parseFloat(product.final_price).toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-sm line-through whitespace-nowrap" style={{ color: P.muted }}>
              Rs. {parseFloat(product.price).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
