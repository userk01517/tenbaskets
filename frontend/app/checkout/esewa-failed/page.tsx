"use client";

import Link from "next/link";

export default function EsewaFailedPage() {
  return (
    <div className="min-h-screen bg-[#F5ECD7] flex items-center justify-center px-4">
      <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] shadow-sm p-10 max-w-md w-full text-center">
        <div className="text-5xl mb-5">❌</div>
        <h1 className="text-2xl font-black text-[#2C1810] mb-2">Payment Cancelled</h1>
        <p className="text-[#8B6F5E] text-sm mb-6">
          Your eSewa payment was cancelled or failed. Your cart is still saved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/cart"
            className="px-6 py-3 bg-[#2C1810] hover:bg-[#1A0F08] text-[#FDF6EC] font-bold rounded-xl text-sm transition-colors"
          >
            Back to Cart
          </Link>
          <Link
            href="/products"
            className="px-6 py-3 border border-[#D4A574] text-[#2C1810] font-semibold rounded-xl text-sm hover:border-[#D4A574] hover:text-[#1A0F08] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
