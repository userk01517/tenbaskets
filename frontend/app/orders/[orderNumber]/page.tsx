"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { ordersService } from "@/services/ordersService";
import { useAuth } from "@/context/AuthContext";
import {
  Order,
  OrderStatus,
  ORDER_STATUS_LABELS,
  ORDER_STEPS,
  PAYMENT_METHOD_LABELS,
} from "@/types/orders";
import toast from "react-hot-toast";
import axios from "axios";

const STATUS_BADGE: Record<OrderStatus, "amber" | "green" | "red" | "stone" | "blue"> = {
  PENDING: "amber",
  CONFIRMED: "blue",
  BAKING: "amber",
  SHIPPED: "blue",
  DELIVERED: "green",
  CANCELLED: "red",
};

function OrderStepper({ order }: { order: Order }) {
  if (order.status === "CANCELLED") {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center">
        <div className="text-3xl mb-2">❌</div>
        <p className="font-semibold text-red-700">This order was cancelled.</p>
        {order.status_history.find((h) => h.new_status === "CANCELLED") && (
          <p className="text-xs text-red-500 mt-1">
            {new Date(
              order.status_history.find((h) => h.new_status === "CANCELLED")!.created_at
            ).toLocaleString("en-NP")}
          </p>
        )}
      </div>
    );
  }

  const currentIdx = ORDER_STEPS.indexOf(order.status);

  return (
    <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
      <h2 className="font-bold text-[#FFF6F8] mb-6">Order Progress</h2>
      <div className="relative">
        {/* Progress line */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-[#3A1120]" />
        <div
          className="absolute top-4 left-4 h-0.5 bg-[#761634] transition-all duration-500"
          style={{
            width: `${(currentIdx / (ORDER_STEPS.length - 1)) * (100 - (8 / ORDER_STEPS.length))}%`,
          }}
        />

        <div className="relative flex justify-between">
          {ORDER_STEPS.map((step, idx) => {
            const done = idx <= currentIdx;
            const active = idx === currentIdx;
            // Get timestamp from history
            const histEntry = order.status_history.find((h) => h.new_status === step);
            return (
              <div key={step} className="flex flex-col items-center gap-2 z-10">
                <div
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors ${
                    done
                      ? "bg-[#761634] border-[#761634] text-[#FFF6F8]"
                      : "bg-[#2D0C19] border-[#64263E] text-[#C59BA8]"
                  } ${active ? "ring-4 ring-[#4B1A2F]" : ""}`}
                >
                  {done && idx < currentIdx ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>
                <div className="text-center">
                  <p className={`text-xs font-medium leading-tight ${done ? "text-[#F1C0CC]" : "text-[#C59BA8]"}`}>
                    {ORDER_STATUS_LABELS[step]}
                  </p>
                  {histEntry && (
                    <p className="text-[10px] text-[#C59BA8] mt-0.5">
                      {new Date(histEntry.created_at).toLocaleDateString("en-NP", { month: "short", day: "numeric" })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    ordersService
      .getOrder(orderNumber)
      .then(setOrder)
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          router.replace("/orders");
        }
      })
      .finally(() => setLoading(false));
  }, [orderNumber, router]);

  const handleCancel = async () => {
    if (!order || !confirm("Are you sure you want to cancel this order?")) return;
    setCancelling(true);
    try {
      const updated = await ordersService.cancelOrder(order.order_number);
      setOrder(updated);
      toast.success("Order cancelled.");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Cannot cancel this order.");
      }
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="flex justify-center items-center h-96"><Spinner /></div>
      </>
    );
  }

  if (!order) return null;

  const canCancel = ["PENDING", "CONFIRMED", "BAKING"].includes(order.status);

  return (
    <>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href="/orders" className="text-sm text-[#C59BA8] hover:text-[#F1C0CC]">
                ← My Orders
              </Link>
            </div>
            <h1 className="text-xl font-bold text-[#FFF6F8]">
              Order #{order.order_number.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-sm text-[#C59BA8] mt-0.5">
              Placed{" "}
              {new Date(order.created_at).toLocaleDateString("en-NP", {
                year: "numeric", month: "long", day: "numeric",
              })}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Badge label={ORDER_STATUS_LABELS[order.status]} variant={STATUS_BADGE[order.status]} />
            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="text-sm text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
              >
                {cancelling ? "Cancelling…" : "Cancel Order"}
              </button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Stepper */}
          <OrderStepper order={order} />

          {/* Items + totals */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Items */}
            <div className="md:col-span-2 bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
              <h2 className="font-bold text-[#FFF6F8] mb-4">Items Ordered</h2>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium text-[#FFF6F8]">{item.product_name}</p>
                      <p className="text-[#C59BA8] text-xs">
                        Rs. {parseFloat(item.unit_price).toLocaleString()} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-[#FFF6F8]">
                      Rs. {parseFloat(item.line_total).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-[#4B1A2F] mt-4 pt-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#C59BA8]">
                  <span>Subtotal</span>
                  <span>Rs. {parseFloat(order.subtotal).toLocaleString()}</span>
                </div>
                {parseFloat(order.discount) > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount {order.coupon_code && `(${order.coupon_code})`}</span>
                    <span>−Rs. {parseFloat(order.discount).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-[#FFF6F8] text-base pt-2 border-t border-[#4B1A2F]">
                  <span>Total</span>
                  <span>Rs. {parseFloat(order.total).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Delivery + payment info */}
            <div className="space-y-4">
              <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-5">
                <h3 className="font-semibold text-[#FFF6F8] mb-3 text-sm">Delivery Address</h3>
                <div className="text-sm text-[#FFF6F8] space-y-0.5">
                  <p>{order.delivery_address.street}</p>
                  <p>{order.delivery_address.city}, {order.delivery_address.state}</p>
                  <p>{order.delivery_address.postal_code}</p>
                </div>
              </div>

              <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-5">
                <h3 className="font-semibold text-[#FFF6F8] mb-3 text-sm">Payment</h3>
                <div className="text-sm text-[#FFF6F8] space-y-1">
                  <p>{PAYMENT_METHOD_LABELS[order.payment?.method]}</p>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
                    order.payment?.status === "PAID"
                      ? "bg-green-100 text-green-700"
                      : "bg-[#3A1120] text-[#F1C0CC]"
                  }`}>
                    {order.payment?.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
