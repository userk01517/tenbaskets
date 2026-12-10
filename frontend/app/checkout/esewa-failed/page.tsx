"use client";

import Link from "next/link";

export default function EsewaFailedPage() {
  return (
    <div className="min-h-screen bg-[#1A0710] flex items-center justify-center px-4">
      <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] shadow-sm p-10 max-w-md w-full text-center">
        <div className="text-5xl mb-5">❌</div>
        <h1 className="text-2xl font-black text-[#FFF6F8] mb-2">Payment Cancelled</h1>
        <p className="text-[#C59BA8] text-sm mb-6">
          Your eSewa payment was cancelled or failed. Your cart is still saved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/cart"
            className="px-6 py-3 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-bold rounded-xl text-sm transition-colors"
          >
            Back to Cart
          </Link>
          <Link
            href="/products"
            className="px-6 py-3 border border-[#64263E] text-[#FFF6F8] font-semibold rounded-xl text-sm hover:border-[#64263E] hover:text-[#F1C0CC] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
