"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Footer from "@/components/Footer";
import ProductCard from "@/components/catalog/ProductCard";
import ProductFiltersPanel from "@/components/catalog/ProductFiltersPanel";
import Pagination from "@/components/catalog/Pagination";
import Spinner from "@/components/ui/Spinner";
import { catalogService } from "@/services/catalogService";
import { useAuth } from "@/context/AuthContext";
import { Category, Product, PaginatedResponse } from "@/types/catalog";
import toast from "react-hot-toast";
import axios from "axios";
import { Sparkles, SlidersHorizontal, ShoppingBag } from "lucide-react";

// ── Colour tokens ─────────────────────────────────────────────────────────────
const C = {
  pageBg:  "#F5ECD7",
  card:    "#FDF6EC",
  borderL: "#EDD9BA",
  borderM: "#D4A574",
  muted:   "#8B6F5E",
  head:    "#2C1810",
  body:    "#4A3728",
  rose:    "#C4846A",
  gold:    "#C49A4A",
  cream:   "#FDF6EC",
  dark:    "#1A0F08",
};

const DEFAULT_FILTERS = {
  search: "", category: "", dietary: "NONE",
  min_price: "", max_price: "", ordering: "-created_at",
};
const PAGE_SIZE = 12;

export default function ProductsPage() {
  const { isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "specials" ? "specials" : "all";

  const [activeTab, setActiveTab]   = useState<"all"|"specials">(initialTab);
  const [filters, setFilters]       = useState(DEFAULT_FILTERS);
  const [debouncedFilters, setDebouncedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage]             = useState(1);
  const [data, setData]             = useState<PaginatedResponse<Product> | null>(null);
  const [specials, setSpecials]     = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [specialsLoading, setSpecialsLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState<Set<number>>(new Set());
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Debounce search
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setDebouncedFilters(filters); setPage(1); }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [filters]);

  // Load categories
  useEffect(() => { catalogService.getCategories().then(setCategories).catch(() => {}); }, []);

  // Load wishlist
  useEffect(() => {
    if (!isAuthenticated) return;
    catalogService.getWishlist().then(items => setWishlisted(new Set(items.map(i => i.product.id)))).catch(() => {});
  }, [isAuthenticated]);

  // Load all products
  useEffect(() => {
    setLoading(true);
    catalogService.getProducts({ ...debouncedFilters, page })
      .then(res => setData(res))
      .catch(() => toast.error("Failed to load products."))
      .finally(() => setLoading(false));
  }, [debouncedFilters, page]);

  // Load today's specials — random 1-3 products
  useEffect(() => {
    setSpecialsLoading(true);
    catalogService.getProducts({ ordering: "-created_at" })
      .then(res => {
        const shuffled = [...res.results].sort(() => Math.random() - 0.5);
        setSpecials(shuffled.slice(0, Math.min(3, shuffled.length)));
      })
      .catch(() => {})
      .finally(() => setSpecialsLoading(false));
  }, []);

  const handleWishlist = useCallback(async (product: Product) => {
    if (!isAuthenticated) { toast.error("Please log in to use your wishlist."); return; }
    const isW = wishlisted.has(product.id);
    try {
      if (isW) {
        await catalogService.removeFromWishlist(product.id);
        setWishlisted(prev => { const n = new Set(prev); n.delete(product.id); return n; });
        toast.success("Removed from wishlist.");
      } else {
        await catalogService.addToWishlist(product.id);
        setWishlisted(prev => new Set(prev).add(product.id));
        toast.success("Added to wishlist!");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || "Wishlist update failed.");
    }
  }, [isAuthenticated, wishlisted]);

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Header ────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold font-display" style={{ color: C.head }}>Shop</h1>
            <p className="text-sm mt-0.5" style={{ color: C.muted }}>
              {activeTab === "specials" ? `${specials.length} today's special${specials.length !== 1 ? "s" : ""}` : data ? `${data.count} product${data.count !== 1 ? "s" : ""}` : ""}
            </p>
          </div>

          {/* Tab switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: C.card, border: `1px solid ${C.borderL}` }}>
            <button onClick={() => setActiveTab("all")}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all"
              style={activeTab === "all"
                ? { background: C.head, color: C.cream }
                : { color: C.muted }}>
              All Products
            </button>
            <button onClick={() => setActiveTab("specials")}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all"
              style={activeTab === "specials"
                ? { background: C.gold, color: C.dark }
                : { color: C.muted }}>
              <Sparkles size={12} strokeWidth={2} /> Today's Specials
            </button>
          </div>

          {/* Mobile filter toggle — only for All tab */}
          {activeTab === "all" && (
            <button className="md:hidden flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg"
              style={{ background: C.card, border: `1px solid ${C.borderM}`, color: C.head }}
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}>
              <SlidersHorizontal size={14} strokeWidth={1.8} /> Filters
            </button>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            TODAY'S SPECIALS TAB
            ══════════════════════════════════════════════════════════════ */}
        {activeTab === "specials" && (
          <div>
            {/* Banner */}
            <div className="rounded-2xl p-6 mb-8 flex items-center gap-4"
              style={{ background: "linear-gradient(135deg, #2C1810, #4A3728)", border: `1px solid ${C.borderM}` }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "rgba(196,154,74,0.2)", border: "1px solid rgba(196,154,74,0.3)" }}>
                <Sparkles size={22} strokeWidth={1.5} style={{ color: C.gold }} />
              </div>
              <div>
                <p className="font-bold text-sm mb-0.5" style={{ color: C.cream }}>Today's Specials</p>
                <p className="text-xs" style={{ color: "rgba(253,246,236,0.65)" }}>
                  Handpicked fresh from the oven this morning. Changes daily — get them while they last.
                </p>
              </div>
            </div>

            {specialsLoading ? (
              <div className="flex justify-center items-center h-64"><Spinner /></div>
            ) : specials.length === 0 ? (
              <div className="text-center py-24">
                <Sparkles size={48} strokeWidth={1} style={{ color: C.borderM, margin: "0 auto 16px" }} />
                <h3 className="text-lg font-bold mb-2" style={{ color: C.head }}>No specials today</h3>
                <p className="text-sm" style={{ color: C.muted }}>Check back tomorrow for fresh picks.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {specials.map((product, i) => (
                  <div key={product.id} className="relative">
                    {/* Special badge on card */}
                    <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                      style={{ background: C.gold, color: C.dark }}>
                      <Sparkles size={9} strokeWidth={2.5} /> Special
                    </div>
                    <ProductCard
                      product={product}
                      isWishlisted={wishlisted.has(product.id)}
                      onWishlistToggle={handleWishlist}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            ALL PRODUCTS TAB
            ══════════════════════════════════════════════════════════════ */}
        {activeTab === "all" && (
          <div className="flex gap-6">
            {/* Sidebar */}
            <div className={`${mobileFiltersOpen ? "block" : "hidden"} md:block w-full md:w-64 shrink-0`}>
              <ProductFiltersPanel
                filters={filters}
                categories={categories}
                onChange={f => setFilters(f)}
                onReset={() => setFilters(DEFAULT_FILTERS)}
              />
            </div>

            {/* Grid */}
            <div className="flex-1 min-w-0">
              {loading ? (
                <div className="flex justify-center items-center h-64"><Spinner /></div>
              ) : data?.results.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-4xl mb-4 opacity-30">🛒</div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: C.head }}>No products found</h3>
                  <p className="text-sm" style={{ color: C.muted }}>Try adjusting your filters or search term.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {data?.results.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isWishlisted={wishlisted.has(product.id)}
                        onWishlistToggle={handleWishlist}
                      />
                    ))}
                  </div>
                  <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
                </>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
