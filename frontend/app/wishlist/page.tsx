"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import ProductCard from "@/components/catalog/ProductCard";
import Spinner from "@/components/ui/Spinner";
import { catalogService } from "@/services/catalogService";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { WishlistItem, Product } from "@/types/catalog";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const { isLoading: authLoading } = useRequireAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    catalogService
      .getWishlist()
      .then(setItems)
      .catch(() => toast.error("Failed to load wishlist."))
      .finally(() => setLoading(false));
  }, [authLoading]);

  const handleRemove = async (product: Product) => {
    try {
      await catalogService.removeFromWishlist(product.id);
      setItems((prev) => prev.filter((i) => i.product.id !== product.id));
      toast.success("Removed from wishlist.");
    } catch {
      toast.error("Failed to remove item.");
    }
  };

  if (authLoading || loading) {
    return (
      <>
        <div className="flex justify-center items-center h-96">
          <Spinner />
        </div>
      </>
    );
  }

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-[#2C1810] mb-1">My Wishlist</h1>
        <p className="text-[#8B6F5E] text-sm mb-6">
          {items.length} saved item{items.length !== 1 ? "s" : ""}
        </p>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">💛</div>
            <h2 className="text-lg font-semibold text-[#1A0F08] mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-[#8B6F5E] text-sm mb-6">
              Save products you love to come back to them later.
            </p>
            <Link
              href="/products"
              className="px-6 py-2.5 bg-[#2C1810] hover:bg-[#1A0F08] text-[#FDF6EC] font-semibold rounded-xl text-sm transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {items.map((item) => (
              <ProductCard
                key={item.id}
                product={item.product}
                isWishlisted={true}
                onWishlistToggle={handleRemove}
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
