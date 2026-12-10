"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/catalog/Pagination";
import { ordersService } from "@/services/ordersService";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { OrderSummary, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/types/orders";
import type { OrderStatus } from "@/types/orders";

const STATUS_BADGE: Record<OrderStatus, "amber" | "green" | "red" | "stone" | "blue"> = {
  PENDING: "amber",
  CONFIRMED: "blue",
  BAKING: "amber",
  SHIPPED: "blue",
  DELIVERED: "green",
  CANCELLED: "red",
};

export default function OrdersPage() {
  const { isLoading: authLoading } = useRequireAuth();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (authLoading) return;
    setLoading(true);
    ordersService
      .getOrders(page)
      .then((data) => {
        setOrders(data.results);
        setTotalPages(Math.ceil(data.count / 10));
      })
      .finally(() => setLoading(false));
  }, [authLoading, page]);

  if (authLoading || loading) {
    return (
      <>
        <div className="flex justify-center items-center h-96"><Spinner /></div>
      </>
    );
  }

  return (
    <>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-[#FFF6F8] mb-6">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">📦</div>
            <h2 className="text-lg font-semibold text-[#F1C0CC] mb-2">No orders yet</h2>
            <p className="text-[#C59BA8] text-sm mb-6">Start shopping and your orders will appear here.</p>
            <Link href="/products" className="px-6 py-2.5 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-semibold rounded-xl text-sm transition-colors">
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.order_number}`}
                  className="block bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] hover:border-[#4B122A] hover:shadow-sm transition-all p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#FFF6F8] text-sm">
                        #{order.order_number.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-[#C59BA8] mt-0.5">
                        {new Date(order.created_at).toLocaleDateString("en-NP", {
                          year: "numeric", month: "long", day: "numeric",
                        })}
                      </p>
                      <p className="text-xs text-[#C59BA8] mt-1">
                        {order.item_count} item{order.item_count !== 1 ? "s" : ""} ·{" "}
                        {PAYMENT_METHOD_LABELS[order.payment?.method] ?? "—"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge
                        label={ORDER_STATUS_LABELS[order.status]}
                        variant={STATUS_BADGE[order.status]}
                      />
                      <p className="font-bold text-[#FFF6F8] mt-2 text-sm">
                        Rs. {parseFloat(order.total).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
