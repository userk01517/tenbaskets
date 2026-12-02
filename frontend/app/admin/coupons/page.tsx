"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api from "@/lib/api";
import toast from "react-hot-toast";
import axios from "axios";

interface Coupon {
  id: number;
  code: string;
  discount_type: "PERCENT" | "FIXED";
  discount_value: string;
  min_order_amount: string;
  max_uses: number | null;
  times_used: number;
  is_active: boolean;
  valid_from: string;
  valid_until: string | null;
}

interface CouponForm {
  code: string;
  discount_type: "PERCENT" | "FIXED";
  discount_value: string;
  min_order_amount: string;
  max_uses: string;
  valid_from: string;
  valid_until: string;
}

const EMPTY_FORM: CouponForm = {
  code: "",
  discount_type: "PERCENT",
  discount_value: "",
  min_order_amount: "0",
  max_uses: "",
  valid_from: new Date().toISOString().slice(0, 10),
  valid_until: "",
};

export default function AdminCouponsPage() {
  const { isLoading: authLoading } = useRequireAuth("ADMIN");
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CouponForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchCoupons = () => {
    api.get("/admin/coupons/")
      .then((res) => setCoupons(res.data.coupons ?? res.data.results ?? []))
      .catch(() => toast.error("Failed to load coupons."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (authLoading) return;
    fetchCoupons();
  }, [authLoading]);

  const setField = (f: keyof CouponForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [f]: e.target.value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.discount_value) {
      toast.error("Code and discount value are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.toUpperCase().trim(),
        discount_type: form.discount_type,
        discount_value: form.discount_value,
        min_order_amount: form.min_order_amount || "0",
        max_uses: form.max_uses ? parseInt(form.max_uses) : null,
        valid_from: form.valid_from,
        valid_until: form.valid_until || null,
      };
      const res = await api.post("/admin/coupons/", payload);
      const newCoupon = res.data.coupon ?? res.data;
      setCoupons((prev) => [newCoupon, ...prev]);
      setForm(EMPTY_FORM);
      setShowForm(false);
      toast.success("Coupon created!");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Failed to create coupon.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (coupon: Coupon) => {
    setTogglingId(coupon.id);
    try {
      const res = await api.patch(`/admin/coupons/${coupon.id}/`, { is_active: !coupon.is_active });
      const updated = res.data.coupon ?? { ...coupon, is_active: !coupon.is_active };
      setCoupons((prev) => prev.map((c) => c.id === coupon.id ? { ...c, is_active: updated.is_active } : c));
      toast.success(`Coupon ${updated.is_active ? "activated" : "deactivated"}.`);
    } catch {
      toast.error("Update failed.");
    } finally {
      setTogglingId(null);
    }
  };

  if (authLoading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  return (
    <>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#8B6F5E] mb-4 flex items-center gap-1.5">
          <Link href="/admin" className="hover:text-[#1A0F08]">Admin</Link>
          <span>/</span>
          <span className="text-[#1A0F08] font-medium">Coupons</span>
        </nav>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#2C1810]">Coupons</h1>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="px-4 py-2 bg-[#2C1810] hover:bg-[#1A0F08] text-[#FDF6EC] text-sm font-semibold rounded-xl transition-colors"
          >
            {showForm ? "Cancel" : "+ New Coupon"}
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="bg-[#FDF6EC] rounded-2xl border border-[#F5DDD4] p-6 mb-6">
            <h2 className="font-bold text-[#2C1810] mb-4">Create Coupon</h2>
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#2C1810] mb-1">Coupon Code *</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={setField("code")}
                  placeholder="e.g. WELCOME10"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574] uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2C1810] mb-1">Discount Type</label>
                <select
                  value={form.discount_type}
                  onChange={setField("discount_type")}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                >
                  <option value="PERCENT">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (Rs.)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2C1810] mb-1">
                  Discount Value * {form.discount_type === "PERCENT" ? "(0–100)" : "(Rs.)"}
                </label>
                <input
                  type="number"
                  value={form.discount_value}
                  onChange={setField("discount_value")}
                  min="0"
                  max={form.discount_type === "PERCENT" ? "100" : undefined}
                  step="0.01"
                  placeholder={form.discount_type === "PERCENT" ? "10" : "500"}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2C1810] mb-1">Min Order Amount (Rs.)</label>
                <input
                  type="number"
                  value={form.min_order_amount}
                  onChange={setField("min_order_amount")}
                  min="0"
                  step="1"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2C1810] mb-1">Max Uses (leave blank for unlimited)</label>
                <input
                  type="number"
                  value={form.max_uses}
                  onChange={setField("max_uses")}
                  min="1"
                  placeholder="Unlimited"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2C1810] mb-1">Valid From</label>
                <input
                  type="date"
                  value={form.valid_from}
                  onChange={setField("valid_from")}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#2C1810] mb-1">Valid Until (leave blank for no expiry)</label>
                <input
                  type="date"
                  value={form.valid_until}
                  onChange={setField("valid_until")}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#2C1810] hover:bg-[#1A0F08] disabled:bg-[#D4A574] text-[#FDF6EC] font-semibold rounded-lg text-sm transition-colors"
                >
                  {saving ? "Creating…" : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-64"><Spinner /></div>
        ) : coupons.length === 0 ? (
          <div className="text-center py-20 bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA]">
            <div className="text-5xl mb-4">🎟️</div>
            <p className="text-[#8B6F5E]">No coupons yet. Create the first one!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {coupons.map((coupon) => {
              const isExpired = coupon.valid_until && new Date(coupon.valid_until) < new Date();
              return (
                <div key={coupon.id} className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-5 flex items-center justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-black text-[#2C1810] text-base tracking-widest uppercase">
                        {coupon.code}
                      </span>
                      <Badge label={coupon.is_active && !isExpired ? "Active" : isExpired ? "Expired" : "Inactive"} variant={coupon.is_active && !isExpired ? "green" : "stone"} />
                    </div>
                    <p className="text-sm text-[#2C1810]">
                      {coupon.discount_type === "PERCENT"
                        ? `${coupon.discount_value}% off`
                        : `Rs. ${parseFloat(coupon.discount_value).toLocaleString()} off`}
                      {parseFloat(coupon.min_order_amount) > 0 && ` · Min order Rs. ${parseFloat(coupon.min_order_amount).toLocaleString()}`}
                    </p>
                    <p className="text-xs text-[#8B6F5E] mt-0.5">
                      Used {coupon.times_used}{coupon.max_uses ? `/${coupon.max_uses}` : ""} times
                      {coupon.valid_until && ` · Expires ${new Date(coupon.valid_until).toLocaleDateString("en-NP")}`}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggle(coupon)}
                    disabled={togglingId === coupon.id || !!isExpired}
                    className={`shrink-0 px-4 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 ${
                      coupon.is_active
                        ? "bg-[#EDD9BA] text-[#2C1810] hover:bg-[#D4A574]"
                        : "bg-[#2C1810] text-[#FDF6EC] hover:bg-[#1A0F08]"
                    }`}
                  >
                    {togglingId === coupon.id ? "…" : coupon.is_active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
