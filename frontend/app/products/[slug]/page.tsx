"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import StarRating from "@/components/ui/StarRating";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import { catalogService } from "@/services/catalogService";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Product, Review, DIETARY_LABELS } from "@/types/catalog";
import toast from "react-hot-toast";
import axios from "axios";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated, user } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    catalogService
      .getProduct(slug)
      .then(({ product, is_wishlisted }) => {
        setProduct(product);
        setIsWishlisted(is_wishlisted);
        // Check if current user already reviewed
        if (user && product.reviews) {
          setHasReviewed(
            product.reviews.some((r: Review) => r.user.id === user.id)
          );
        }
      })
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true);
        } else {
          toast.error("Failed to load product.");
        }
      })
      .finally(() => setLoading(false));
  }, [slug, user]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to add items to your cart.");
      return;
    }
    setAddingToCart(true);
    try {
      await addItem(product!.id, 1);
      toast.success(`${product!.name} added to cart!`);
    } catch {
      toast.error("Could not add to cart.");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to use your wishlist.");
      return;
    }
    try {
      if (isWishlisted) {
        await catalogService.removeFromWishlist(product!.id);
        setIsWishlisted(false);
        toast.success("Removed from wishlist.");
      } else {
        await catalogService.addToWishlist(product!.id);
        setIsWishlisted(true);
        toast.success("Added to wishlist!");
      }
    } catch {
      toast.error("Wishlist update failed.");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please log in to submit a review.");
      return;
    }
    setSubmittingReview(true);
    try {
      const review = await catalogService.createReview(slug, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setProduct((prev) =>
        prev
          ? { ...prev, reviews: [review, ...(prev.reviews ?? [])] }
          : prev
      );
      setHasReviewed(true);
      setReviewComment("");
      toast.success("Review submitted!");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Could not submit review.");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="flex justify-center items-center h-96">
          <Spinner />
        </div>
      </>
    );
  }

  if (notFound || !product) {
    return (
      <>
        <div className="max-w-2xl mx-auto text-center py-24 px-4">
          <div className="text-5xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-[#FFF6F8] mb-2">
            Product not found
          </h1>
          <p className="text-[#C59BA8] mb-6">
            This product may have been removed or is no longer available.
          </p>
          <Link
            href="/products"
            className="px-6 py-2.5 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] rounded-lg font-semibold text-sm transition-colors"
          >
            Back to Shop
          </Link>
        </div>
      </>
    );
  }

  const hasDiscount =
    product.discount_price !== null &&
    parseFloat(product.discount_price) < parseFloat(product.price);

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#C59BA8] mb-6 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#F1C0CC]">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#F1C0CC]">Shop</Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                href={`/products?category=${product.category.slug}`}
                className="hover:text-[#F1C0CC]"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#F1C0CC] font-medium truncate">{product.name}</span>
        </nav>

        {/* Main content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
          {/* Image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#1A0710]">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl">
                🧁
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            {product.category && (
              <Link
                href={`/products?category=${product.category.slug}`}
                className="text-sm text-[#FFF6F8] hover:text-[#F1C0CC] font-medium mb-2"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="text-3xl font-bold text-[#FFF6F8] mb-3">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <StarRating rating={product.average_rating} size="md" />
              <span className="text-sm text-[#C59BA8]">
                {product.average_rating
                  ? `${product.average_rating} / 5`
                  : "No reviews yet"}{" "}
                {product.review_count > 0 && `(${product.review_count})`}
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-bold text-[#FFF6F8]">
                Rs. {parseFloat(product.final_price).toLocaleString()}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-[#C59BA8] line-through">
                    Rs. {parseFloat(product.price).toLocaleString()}
                  </span>
                  <Badge
                    label={`Save ${Math.round(((parseFloat(product.price) - parseFloat(product.discount_price!)) / parseFloat(product.price)) * 100)}%`}
                    variant="red"
                  />
                </>
              )}
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {product.dietary_info !== "NONE" && (
                <Badge label={DIETARY_LABELS[product.dietary_info]} variant="green" />
              )}
              {product.in_stock ? (
                <Badge label={`${product.stock} in stock`} variant="amber" />
              ) : (
                <Badge label="Out of stock" variant="red" />
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-[#FFF6F8] text-sm leading-relaxed mb-6">
                {product.description}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 mt-auto">
              <button
                disabled={!product.in_stock || addingToCart}
                className="flex-1 py-3 bg-[#12040A] hover:bg-[#10040A] disabled:bg-[#4B122A] disabled:text-[#C59BA8] text-[#FFF6F8] font-semibold rounded-xl transition-colors"
                onClick={handleAddToCart}
              >
                {addingToCart ? "Adding…" : product.in_stock ? "Add to Cart" : "Out of Stock"}
              </button>
              <button
                onClick={handleWishlist}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={`p-3 rounded-xl border transition-colors ${
                  isWishlisted
                    ? "bg-red-50 border-red-200 text-red-500"
                    : "border-[#64263E] text-[#C59BA8] hover:border-red-200 hover:text-red-400"
                }`}
              >
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  fill={isWishlisted ? "currentColor" : "none"}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Reviews section */}
        <section>
          <h2 className="text-xl font-bold text-[#FFF6F8] mb-6">
            Reviews ({product.review_count})
          </h2>

          {/* Write a review */}
          {isAuthenticated && user?.role === "CUSTOMER" && !hasReviewed && (
            <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6 mb-6">
              <h3 className="font-semibold text-[#FFF6F8] mb-4">
                Write a Review
              </h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#F1C0CC] mb-2">
                    Your rating
                  </label>
                  <StarRating
                    rating={reviewRating}
                    size="lg"
                    interactive
                    onRate={setReviewRating}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#F1C0CC] mb-1">
                    Comment (optional)
                  </label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                    placeholder="Share your experience with this product…"
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E] focus:border-[#D15A7B] resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 bg-[#12040A] hover:bg-[#10040A] disabled:bg-[#4B1A2F] text-[#FFF6F8] font-semibold rounded-lg text-sm transition-colors"
                >
                  {submittingReview ? "Submitting…" : "Submit Review"}
                </button>
              </form>
            </div>
          )}

          {/* Review list */}
          {product.reviews && product.reviews.length > 0 ? (
            <div className="space-y-4">
              {product.reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-5"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#12040A] text-[#FFF6F8] flex items-center justify-center text-sm font-bold uppercase">
                        {review.user.first_name?.[0] ?? "U"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#FFF6F8]">
                          {review.user.first_name} {review.user.last_name}
                        </p>
                        <p className="text-xs text-[#C59BA8]">
                          {new Date(review.created_at).toLocaleDateString(
                            "en-NP",
                            { year: "numeric", month: "short", day: "numeric" }
                          )}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                  {review.comment && (
                    <p className="text-sm text-[#FFF6F8] leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#2D0C19] rounded-2xl border border-[#4B1A2F]">
              <div className="text-4xl mb-3">⭐</div>
              <p className="text-[#C59BA8] text-sm">
                No reviews yet. Be the first to review this product!
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
