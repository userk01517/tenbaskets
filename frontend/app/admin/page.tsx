"use client";

import { useEffect, useState } from "react";
import Spinner from "@/components/ui/Spinner";
import { adminService, DashboardStats } from "@/services/adminService";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import Link from "next/link";

function StatCard({
  icon, label, value, sub, href,
}: {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  href?: string;
}) {
  const content = (
    <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        {href && <span className="text-xs text-[#FFF6F8] font-medium">View →</span>}
      </div>
      <p className="text-2xl font-bold text-[#FFF6F8]">{value}</p>
      <p className="text-sm font-medium text-[#FFF6F8] mt-0.5">{label}</p>
      {sub && <p className="text-xs text-[#C59BA8] mt-0.5">{sub}</p>}
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

// Simple bar chart using pure CSS
function MonthlySalesChart({ data }: { data: DashboardStats["monthly_sales"] }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  return (
    <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
      <h2 className="font-bold text-[#FFF6F8] mb-1">Monthly Sales</h2>
      <p className="text-xs text-[#C59BA8] mb-5">Last 6 months — delivered orders</p>
      <div className="flex items-end gap-3 h-40">
        {data.map((month) => (
          <div key={month.month} className="flex-1 flex flex-col items-center gap-1">
            <p className="text-xs font-semibold text-[#F1C0CC]">
              {month.revenue > 0 ? `Rs.${(month.revenue / 1000).toFixed(0)}k` : "—"}
            </p>
            <div className="w-full bg-[#1A0710] rounded-t-lg relative overflow-hidden" style={{ height: "100px" }}>
              <div
                className="absolute bottom-0 left-0 right-0 bg-[#761634] rounded-t-lg transition-all duration-700"
                style={{ height: `${(month.revenue / maxRevenue) * 100}%` }}
              />
            </div>
            <p className="text-[10px] text-[#C59BA8] text-center leading-tight">{month.month}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { isLoading: authLoading } = useRequireAuth("ADMIN");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    adminService.getDashboardStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, [authLoading]);

  if (authLoading || loading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  if (!stats) return null;

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#FFF6F8]">Admin Dashboard</h1>
          <p className="text-[#C59BA8] text-sm mt-0.5">TenBaskets platform overview</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon="💰"
            label="Total Revenue"
            value={`Rs. ${stats.total_revenue.toLocaleString()}`}
            sub="Delivered orders"
          />
          <StatCard
            icon="📦"
            label="Total Orders"
            value={stats.total_orders}
            href="/admin/orders"
          />
          <StatCard
            icon="👥"
            label="Total Users"
            value={stats.total_users}
            href="/admin/users"
          />
          <StatCard
            icon="🎓"
            label="Total Bookings"
            value={stats.total_bookings}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Monthly chart — spans 2 cols */}
          <div className="lg:col-span-2">
            <MonthlySalesChart data={stats.monthly_sales} />
          </div>

          {/* Low stock alert */}
          <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
            <h2 className="font-bold text-[#FFF6F8] mb-1">Low Stock Alerts</h2>
            <p className="text-xs text-[#C59BA8] mb-4">Products with ≤ 5 units</p>
            {stats.low_stock_products.length === 0 ? (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">✅</div>
                <p className="text-sm text-[#C59BA8]">All products are well-stocked.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {stats.low_stock_products.map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span className="text-[#F1C0CC] truncate mr-2">{p.name}</span>
                    <span className={`font-bold shrink-0 ${p.stock === 0 ? "text-red-600" : "text-[#FFF6F8]"}`}>
                      {p.stock === 0 ? "Out" : `${p.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <Link href="/admin/products" className="block text-center text-xs text-[#F1C0CC] hover:text-[#FFF6F8] mt-4 font-medium">
              Manage Products →
            </Link>
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: "/admin/orders", icon: "📦", label: "Orders" },
            { href: "/admin/products", icon: "🛍️", label: "Products" },
            { href: "/admin/coupons", icon: "🎟️", label: "Coupons" },
            { href: "/admin/instructors", icon: "🎓", label: "Instructors" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-4 text-center hover:border-[#4B122A] hover:shadow-sm transition-all"
            >
              <div className="text-2xl mb-2">{link.icon}</div>
              <p className="text-sm font-semibold text-[#F1C0CC]">{link.label}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
