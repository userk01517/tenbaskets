"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import { esewaService } from "@/services/esewaService";
import { useCart } from "@/context/CartContext";

type State = "verifying" | "success" | "failed";

export default function EsewaReturnPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { clear } = useCart();
  const [state, setState] = useState<State>("verifying");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const data = searchParams.get("data");
    if (!data) {
      setState("failed");
      setMessage("No payment data received from eSewa.");
      return;
    }

    esewaService
      .verifyPayment(data)
      .then((res) => {
        if (res.success) {
          clear(); // clear cart after confirmed payment
          setOrderNumber(res.order_number ?? null);
          setState("success");
          // Auto-redirect after 3 seconds
          setTimeout(() => {
            router.push(`/orders/${res.order_number}`);
          }, 3000);
        } else {
          setState("failed");
          setMessage(res.message || "Payment verification failed.");
        }
      })
      .catch(() => {
        setState("failed");
        setMessage("Could not verify payment. Please contact support.");
      });
  }, [searchParams, clear, router]);

  return (
    <div className="min-h-screen bg-[#F5ECD7] flex items-center justify-center px-4">
      <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] shadow-sm p-10 max-w-md w-full text-center">
        {state === "verifying" && (
          <>
            <div className="flex justify-center mb-5">
              <Spinner className="h-12 w-12" />
            </div>
            <h1 className="text-xl font-bold text-[#2C1810] mb-2">Verifying Payment</h1>
            <p className="text-[#8B6F5E] text-sm">Please wait while we confirm your eSewa payment…</p>
          </>
        )}

        {state === "success" && (
          <>
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-[#2C1810] mb-2">Payment Successful! 🎉</h1>
            <p className="text-[#8B6F5E] text-sm mb-1">Your eSewa payment has been verified.</p>
            <p className="text-[#8B6F5E] text-xs mb-6">Redirecting to your order in 3 seconds…</p>
            {orderNumber && (
              <Link
                href={`/orders/${orderNumber}`}
                className="inline-block px-6 py-3 bg-[#2C1810] hover:bg-[#1A0F08] text-[#FDF6EC] font-bold rounded-xl text-sm transition-colors"
              >
                View Order →
              </Link>
            )}
          </>
        )}

        {state === "failed" && (
          <>
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
              <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-[#2C1810] mb-2">Payment Failed</h1>
            <p className="text-[#8B6F5E] text-sm mb-6">{message}</p>
            <div className="flex gap-3 justify-center">
              <Link href="/cart" className="px-5 py-2.5 bg-[#2C1810] hover:bg-[#1A0F08] text-[#FDF6EC] font-bold rounded-xl text-sm transition-colors">
                Return to Cart
              </Link>
              <Link href="/orders" className="px-5 py-2.5 border border-[#D4A574] text-[#2C1810] font-semibold rounded-xl text-sm hover:border-[#D4A574] transition-colors">
                My Orders
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
