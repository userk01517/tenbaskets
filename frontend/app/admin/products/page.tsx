"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/catalog/Pagination";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api from "@/lib/api";
import { Product, DIETARY_LABELS } from "@/types/catalog";
import toast from "react-hot-toast";
import axios from "axios";

export default function AdminProductsPage() {
  const { isLoading: authLoading } = useRequireAuth("ADMIN");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (authLoading) return;
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (debouncedSearch) params.set("search", debouncedSearch);
    api.get(`/admin/products/?${params.toString()}`)
      .then((res) => {
        setProducts(res.data.results ?? []);
        setTotalPages(Math.max(1, Math.ceil((res.data.count ?? 0) / 12)));
      })
      .catch(() => toast.error("Failed to load products."))
      .finally(() => setLoading(false));
  }, [authLoading, page, debouncedSearch]);

  const handleToggleActive = async (product: Product) => {
    setTogglingId(product.id);
    try {
      const res = await api.patch(`/admin/products/${product.id}/`, { is_active: !product.is_active });
      const updated = res.data.product ?? { ...product, is_active: !product.is_active };
      setProducts((prev) => prev.map((p) => p.id === product.id ? { ...p, is_active: updated.is_active } : p));
      toast.success(`Product ${updated.is_active ? "activated" : "deactivated"}.`);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || "Update failed.");
    } finally {
      setTogglingId(null);
    }
  };

  if (authLoading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#8B6F5E] mb-4 flex items-center gap-1.5">
          <Link href="/admin" className="hover:text-[#1A0F08]">Admin</Link>
          <span>/</span>
          <span className="text-[#1A0F08] font-medium">Products</span>
        </nav>

        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <h1 className="text-2xl font-bold text-[#2C1810]">Products</h1>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="px-4 py-2 text-sm rounded-xl border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574] w-64"
          />
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64"><Spinner /></div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA]">
            <div className="text-5xl mb-4">🛍️</div>
            <p className="text-[#8B6F5E]">No products found.</p>
          </div>
        ) : (
          <>
            <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#EDD9BA] bg-[#FDF6EC]">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Product</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Category</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Price</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Stock</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Dietary</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Status</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-[#8B6F5E] uppercase tracking-wide">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => {
                      const hasDiscount = product.discount_price && parseFloat(product.discount_price) < parseFloat(product.price);
                      return (
                        <tr key={product.id} className="border-b border-[#EDD9BA] hover:bg-[#F5ECD7] transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-[#F5ECD7] overflow-hidden shrink-0 relative">
                                {product.image ? (
                                  <Image src={product.image} alt={product.name} fill className="object-cover" sizes="40px" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-lg">🧁</div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <Link href={`/products/${product.slug}`} className="font-semibold text-[#2C1810] hover:text-[#1A0F08] truncate block max-w-[180px]" target="_blank">
                                  {product.name}
                                </Link>
                                {hasDiscount && (
                                  <span className="text-[10px] text-red-600 font-semibold">On sale</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-[#8B6F5E]">
                            {product.category?.name ?? "—"}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-[#2C1810]">Rs. {parseFloat(product.final_price).toLocaleString()}</p>
                            {hasDiscount && (
                              <p className="text-xs text-[#8B6F5E] line-through">Rs. {parseFloat(product.price).toLocaleString()}</p>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`font-semibold ${product.stock === 0 ? "text-red-600" : product.stock <= 5 ? "text-[#2C1810]" : "text-[#1A0F08]"}`}>
                              {product.stock === 0 ? "Out" : product.stock}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            {product.dietary_info !== "NONE" ? (
                              <Badge label={DIETARY_LABELS[product.dietary_info]} variant="green" />
                            ) : (
                              <span className="text-[#8B6F5E] text-xs">—</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge
                              label={product.is_active ? "Active" : "Inactive"}
                              variant={product.is_active ? "green" : "stone"}
                            />
                          </td>
                          <td className="px-5 py-3.5">
                            <button
                              onClick={() => handleToggleActive(product)}
                              disabled={togglingId === product.id}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                                product.is_active
                                  ? "bg-[#EDD9BA] text-[#2C1810] hover:bg-[#D4A574]"
                                  : "bg-[#2C1810] text-[#FDF6EC] hover:bg-[#1A0F08]"
                              }`}
                            >
                              {togglingId === product.id ? "…" : product.is_active ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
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
