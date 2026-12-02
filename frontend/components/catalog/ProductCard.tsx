"use client";

import Image from "next/image";
import Link from "next/link";
import { Product, DIETARY_LABELS } from "@/types/catalog";
import StarRating from "@/components/ui/StarRating";
import Badge from "@/components/ui/Badge";

const P = {
  card:    "#FDF6EC",
  borderL: "#EDD9BA",
  borderM: "#D4A574",
  muted:   "#8B6F5E",
  head:    "#2C1810",
  rose:    "#C4846A",
  gold:    "#C49A4A",
  cream:   "#F5ECD7",
  bg:      "#EDD9BA",
};

interface ProductCardProps {
  product: Product;
  onWishlistToggle?: (product: Product) => void;
  isWishlisted?: boolean;
}

export default function ProductCard({ product, onWishlistToggle, isWishlisted = false }: ProductCardProps) {
  const hasDiscount = product.discount_price !== null && parseFloat(product.discount_price) < parseFloat(product.price);
  const discountPct = hasDiscount
    ? Math.round(((parseFloat(product.price) - parseFloat(product.discount_price!)) / parseFloat(product.price)) * 100)
    : 0;

  return (
    <div className="rounded-2xl overflow-hidden flex flex-col group transition-shadow hover:shadow-lg"
      style={{ background: P.card, border: `1px solid ${P.borderL}` }}>
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden"
        style={{ background: P.bg }}>
        {product.image ? (
          <Image src={product.image} alt={product.name} fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🧁</div>
        )}
        {hasDiscount && (
          <span className="absolute top-2 left-2 text-xs font-bold px-2 py-0.5 rounded-full"
            style={{ background: P.rose, color: P.cream }}>-{discountPct}%</span>
        )}
        {!product.in_stock && (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: "rgba(253,246,236,0.80)" }}>
            <span className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{ background: P.head, color: P.cream }}>Out of stock</span>
          </div>
        )}
        {onWishlistToggle && (
          <button onClick={(e) => { e.preventDefault(); onWishlistToggle(product); }}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute top-2 right-2 p-1.5 rounded-full shadow hover:scale-110 transition-transform"
            style={{ background: "rgba(253,246,236,0.9)" }}>
            <svg className="w-4 h-4" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              style={{ color: isWishlisted ? P.rose : P.muted, fill: isWishlisted ? P.rose : "none" }}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        )}
      </Link>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        {product.category && (
          <p className="text-xs mb-1" style={{ color: P.muted }}>{product.category.name}</p>
        )}
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-sm leading-snug mb-2 line-clamp-2 transition-colors hover:text-[#C4846A]"
            style={{ color: P.head }}>{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1.5 mb-3">
          <StarRating rating={product.average_rating} size="sm" />
          {product.review_count > 0 && (
            <span className="text-xs" style={{ color: P.muted }}>({product.review_count})</span>
          )}
        </div>
        <div className="mt-auto space-y-2">
          {product.dietary_info !== "NONE" && (
            <Badge label={DIETARY_LABELS[product.dietary_info]} variant="rose" />
          )}
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold" style={{ color: P.head }}>
              Rs. {parseFloat(product.final_price).toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-sm line-through" style={{ color: P.muted }}>
                Rs. {parseFloat(product.price).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
