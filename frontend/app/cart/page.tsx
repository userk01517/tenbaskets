"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import { useCart } from "@/context/CartContext";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { ordersService } from "@/services/ordersService";
import { CouponPreview } from "@/types/orders";
import toast from "react-hot-toast";
import axios from "axios";

export default function CartPage() {
  const { isLoading: authLoading } = useRequireAuth();
  const { items, itemCount, subtotal, isLoading, updateItem, removeItem } = useCart();
  const router = useRouter();

  const [couponCode, setCouponCode] = useState("");
  const [couponPreview, setCouponPreview] = useState<CouponPreview | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const handleQtyChange = async (itemId: number, qty: number) => {
    if (qty < 1) return;
    setUpdatingId(itemId);
    try {
      await updateItem(itemId, qty);
      setCouponPreview(null); // reset coupon preview on cart change
    } catch {
      toast.error("Could not update quantity.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (itemId: number) => {
    try {
      await removeItem(itemId);
      setCouponPreview(null);
      toast.success("Item removed.");
    } catch {
      toast.error("Could not remove item.");
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const preview = await ordersService.applyCoupon(couponCode.trim());
      setCouponPreview(preview);
      toast.success(`Coupon applied! You save Rs. ${parseFloat(preview.discount_applied).toLocaleString()}`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Invalid coupon.");
      }
      setCouponPreview(null);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const displayTotal = couponPreview
    ? parseFloat(couponPreview.new_total)
    : subtotal;

  if (authLoading || isLoading) {
    return (
      <>
        <div className="flex justify-center items-center h-96"><Spinner /></div>
      </>
    );
  }

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-[#FFF6F8] mb-6">
          Your Cart {itemCount > 0 && <span className="text-[#C59BA8] font-normal text-lg">({itemCount} items)</span>}
        </h1>

        {items.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-xl font-semibold text-[#F1C0CC] mb-2">Your cart is empty</h2>
            <p className="text-[#C59BA8] text-sm mb-6">Add some delicious baking products to get started.</p>
            <Link href="/products" className="px-6 py-3 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-semibold rounded-xl text-sm transition-colors">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart items */}
            <div className="flex-1 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-4 flex gap-4">
                  {/* Product image */}
                  <Link href={`/products/${item.product.slug}`} className="shrink-0">
                    <div className="w-20 h-20 rounded-xl bg-[#1A0710] overflow-hidden relative">
                      {item.product.image ? (
                        <Image src={item.product.image} alt={item.product.name} fill className="object-cover" sizes="80px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🧁</div>
                      )}
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.product.slug}`}>
                      <p className="font-semibold text-[#FFF6F8] text-sm hover:text-[#F1C0CC] transition-colors line-clamp-1">
                        {item.product.name}
                      </p>
                    </Link>
                    <p className="text-xs text-[#C59BA8] mb-2">
                      Rs. {parseFloat(item.product.final_price).toLocaleString()} each
                    </p>

                    <div className="flex items-center justify-between">
                      {/* Quantity stepper */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1 || updatingId === item.id}
                          className="w-7 h-7 rounded-lg border border-[#64263E] text-[#FFF6F8] hover:bg-[#3A1120] disabled:opacity-40 flex items-center justify-center text-sm font-bold"
                        >−</button>
                        <span className="w-8 text-center text-sm font-semibold text-[#FFF6F8]">
                          {updatingId === item.id ? "…" : item.quantity}
                        </span>
                        <button
                          onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                          disabled={updatingId === item.id}
                          className="w-7 h-7 rounded-lg border border-[#64263E] text-[#FFF6F8] hover:bg-[#3A1120] disabled:opacity-40 flex items-center justify-center text-sm font-bold"
                        >+</button>
                      </div>

                      <div className="flex items-center gap-3">
                        <p className="font-bold text-[#FFF6F8] text-sm">
                          Rs. {parseFloat(item.line_total).toLocaleString()}
                        </p>
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="text-[#C59BA8] hover:text-red-500 transition-colors"
                          aria-label="Remove item"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order summary */}
            <div className="lg:w-80 shrink-0">
              <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6 sticky top-20">
                <h2 className="font-bold text-[#FFF6F8] mb-4">Order Summary</h2>

                {/* Coupon */}
                <div className="mb-4">
                  <label className="block text-xs font-medium text-[#FFF6F8] mb-1">Coupon code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponPreview(null); }}
                      placeholder="e.g. WELCOME10"
                      className="flex-1 px-3 py-2 text-sm border border-[#64263E] rounded-lg bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E] uppercase"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={applyingCoupon || !couponCode.trim()}
                      className="px-3 py-2 text-sm bg-[#12040A] text-[#FFF6F8] rounded-lg hover:bg-[#10040A] disabled:opacity-40 font-medium"
                    >
                      {applyingCoupon ? "…" : "Apply"}
                    </button>
                  </div>
                  {couponPreview && (
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-green-600 font-medium">✓ {couponPreview.code} applied</span>
                      <button onClick={() => { setCouponPreview(null); setCouponCode(""); }} className="text-[#C59BA8] hover:text-red-500">Remove</button>
                    </div>
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-2 text-sm border-t border-[#4B1A2F] pt-4">
                  <div className="flex justify-between text-[#FFF6F8]">
                    <span>Subtotal</span>
                    <span>Rs. {subtotal.toLocaleString()}</span>
                  </div>
                  {couponPreview && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({couponPreview.code})</span>
                      <span>−Rs. {parseFloat(couponPreview.discount_applied).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-[#FFF6F8] text-base pt-2 border-t border-[#4B1A2F]">
                    <span>Total</span>
                    <span>Rs. {displayTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const params = couponPreview ? `?coupon=${couponPreview.code}` : "";
                    router.push(`/checkout${params}`);
                  }}
                  className="w-full mt-5 py-3 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-semibold rounded-xl transition-colors"
                >
                  Proceed to Checkout →
                </button>
                <Link href="/products" className="block text-center text-sm text-[#C59BA8] hover:text-[#F1C0CC] mt-3">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
