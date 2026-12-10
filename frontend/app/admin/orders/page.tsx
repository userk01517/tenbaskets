"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/catalog/Pagination";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api from "@/lib/api";
import { OrderStatus, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/types/orders";
import toast from "react-hot-toast";
import axios from "axios";

type OrderBadge = "amber" | "green" | "red" | "stone" | "blue";

const STATUS_BADGE: Record<OrderStatus, OrderBadge> = {
  PENDING: "amber",
  CONFIRMED: "blue",
  BAKING: "amber",
  SHIPPED: "blue",
  DELIVERED: "green",
  CANCELLED: "red",
};

const ALL_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "BAKING", "SHIPPED", "DELIVERED", "CANCELLED"];

interface AdminOrder {
  id: number;
  order_number: string;
  user_email: string;
  status: OrderStatus;
  total: string;
  item_count: number;
  payment: { method: string; status: string } | null;
  created_at: string;
}

export default function AdminOrdersPage() {
  const { isLoading: authLoading } = useRequireAuth("ADMIN");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = () => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (statusFilter) params.set("status", statusFilter);
    api.get(`/admin/orders/?${params.toString()}`)
      .then((res) => {
        setOrders(res.data.results ?? res.data.orders ?? []);
        const count = res.data.count ?? 0;
        setTotalPages(Math.max(1, Math.ceil(count / 15)));
      })
      .catch(() => toast.error("Failed to load orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (authLoading) return;
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, page, statusFilter]);

  const handleStatusChange = async (order: AdminOrder, newStatus: OrderStatus) => {
    setUpdatingId(order.order_number);
    try {
      await api.patch(`/admin/orders/${order.order_number}/status/`, { status: newStatus });
      setOrders((prev) => prev.map((o) => o.order_number === order.order_number ? { ...o, status: newStatus } : o));
      toast.success(`Order status updated to ${ORDER_STATUS_LABELS[newStatus]}.`);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || "Update failed.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#C59BA8] mb-4 flex items-center gap-1.5">
          <Link href="/admin" className="hover:text-[#F1C0CC]">Admin</Link>
          <span>/</span>
          <span className="text-[#F1C0CC] font-medium">Orders</span>
        </nav>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#FFF6F8]">Orders</h1>
          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm rounded-xl border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
          >
            <option value="">All statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64"><Spinner /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-[#2D0C19] rounded-2xl border border-[#4B1A2F]">
            <div className="text-5xl mb-4">📦</div>
            <p className="text-[#C59BA8]">No orders found.</p>
          </div>
        ) : (
          <>
            <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#4B1A2F] bg-[#2D0C19]">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#C59BA8] uppercase tracking-wide">Order</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#C59BA8] uppercase tracking-wide">Customer</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#C59BA8] uppercase tracking-wide">Date</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#C59BA8] uppercase tracking-wide">Total</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#C59BA8] uppercase tracking-wide">Payment</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#C59BA8] uppercase tracking-wide">Status</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#C59BA8] uppercase tracking-wide">Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-b border-[#4B1A2F] hover:bg-[#1A0710] transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#FFF6F8]">#{order.order_number.slice(0, 8).toUpperCase()}</p>
                          <p className="text-xs text-[#C59BA8]">{order.item_count} item{order.item_count !== 1 ? "s" : ""}</p>
                        </td>
                        <td className="px-5 py-3.5 text-[#FFF6F8] max-w-[160px]">
                          <p className="truncate">{order.user_email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-[#C59BA8]">
                          {new Date(order.created_at).toLocaleDateString("en-NP", { month: "short", day: "numeric", year: "numeric" })}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#FFF6F8]">
                          Rs. {parseFloat(order.total).toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 text-[#C59BA8] text-xs">
                          {order.payment ? (
                            <>
                              <p>{PAYMENT_METHOD_LABELS[order.payment.method as keyof typeof PAYMENT_METHOD_LABELS] ?? order.payment.method}</p>
                              <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                order.payment.status === "PAID" ? "bg-green-100 text-green-700" : "bg-[#3A1120] text-[#F1C0CC]"
                              }`}>
                                {order.payment.status}
                              </span>
                            </>
                          ) : "—"}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge label={ORDER_STATUS_LABELS[order.status]} variant={STATUS_BADGE[order.status]} />
                        </td>
                        <td className="px-5 py-3.5">
                          {order.status !== "CANCELLED" && order.status !== "DELIVERED" ? (
                            <select
                              value={order.status}
                              disabled={updatingId === order.order_number}
                              onChange={(e) => handleStatusChange(order, e.target.value as OrderStatus)}
                              className="text-xs px-2 py-1.5 rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-1 focus:ring-[#64263E] disabled:opacity-50"
                            >
                              {ALL_STATUSES.filter((s) => s !== "CANCELLED").map((s) => (
                                <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs text-[#C59BA8]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </main>
    </>
  );
}
