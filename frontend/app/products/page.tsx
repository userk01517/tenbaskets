"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Head from "next/head";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import BrandLogo from "@/components/BrandLogo";
import HeaderInfo from "@/components/HeaderInfo";
import ProductCard from "@/components/catalog/ProductCard";
import ProductFiltersPanel from "@/components/catalog/ProductFiltersPanel";
import ProductModal from "@/components/catalog/ProductModal";
import Pagination from "@/components/catalog/Pagination";
import Spinner from "@/components/ui/Spinner";
import { catalogService } from "@/services/catalogService";
import { useAuth } from "@/context/AuthContext";
import { Category, Product, PaginatedResponse } from "@/types/catalog";
import toast from "react-hot-toast";
import axios from "axios";
import { SlidersHorizontal } from "lucide-react";
import { mockProducts, mockCategories } from "@/data/mockProducts";

// ── Colour tokens ─────────────────────────────────────────────────────────────
const C = {
  pageBg:  "#1A0710",
  card:    "#2D0C19",
  borderL: "#4B1A2F",
  borderM: "#64263E",
  muted:   "#C59BA8",
  head:    "#FFF6F8",
  body:    "#EAD9DF",
  rose:    "#D15A7B",
  gold:    "#B9653F",
  cream:   "#FFF6F8",
  dark:    "#12040A",
};

const DEFAULT_FILTERS = {
  search: "", category: "", dietary: "NONE",
  min_price: "", max_price: "", ordering: "-created_at",
};
const PAGE_SIZE = 12;

function ProductsContent() {
  const { isAuthenticated } = useAuth();
  
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacityRaw = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const heroOpacity = useSpring(heroOpacityRaw, { stiffness: 200, damping: 40, mass: 0.2 });
  const heroScaleRaw = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const heroScale = useSpring(heroScaleRaw, { stiffness: 180, damping: 35, mass: 0.2 });
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [filters, setFilters]       = useState(DEFAULT_FILTERS);
  const [debouncedFilters, setDebouncedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage]             = useState(1);
  const [data, setData]             = useState<PaginatedResponse<Product> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [wishlisted, setWishlisted] = useState<Set<number>>(new Set());
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Debounce search
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setDebouncedFilters(filters); setPage(1); }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [filters]);

  // Load categories (using mock data)
  useEffect(() => { 
    setCategories(mockCategories);
  }, []);

  // Load wishlist
  useEffect(() => {
    if (!isAuthenticated) return;
    // catalogService.getWishlist().then(items => setWishlisted(new Set(items.map(i => i.product.id)))).catch(() => {});
  }, [isAuthenticated]);

  // Load all products (using mock data)
  useEffect(() => {
    setLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      let filtered = [...mockProducts];
      
      // Apply filters
      if (debouncedFilters.search) {
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(debouncedFilters.search.toLowerCase()) ||
          p.description.toLowerCase().includes(debouncedFilters.search.toLowerCase())
        );
      }
      
      if (debouncedFilters.category) {
        filtered = filtered.filter(p => p.category.slug === debouncedFilters.category);
      }
      
      if (debouncedFilters.min_price) {
        filtered = filtered.filter(p => parseFloat(p.price) >= parseFloat(debouncedFilters.min_price));
      }
      
      if (debouncedFilters.max_price) {
        filtered = filtered.filter(p => parseFloat(p.price) <= parseFloat(debouncedFilters.max_price));
      }
      
      // Apply sorting
      if (debouncedFilters.ordering === 'price') {
        filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
      } else if (debouncedFilters.ordering === '-price') {
        filtered.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
      } else if (debouncedFilters.ordering === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      }
      
      // Pagination
      const startIdx = (page - 1) * PAGE_SIZE;
      const endIdx = startIdx + PAGE_SIZE;
      const paginatedResults = filtered.slice(startIdx, endIdx);
      
      setData({
        count: filtered.length,
        next: endIdx < filtered.length ? `?page=${page + 1}` : null,
        previous: page > 1 ? `?page=${page - 1}` : null,
        results: paginatedResults,
      });
      setLoading(false);
    }, 300);
    
  }, [debouncedFilters, page]);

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

  const handleImageClick = useCallback((product: Product) => {
    // Preload the product image before opening modal
    if (product.image) {
      const img = new window.Image();
      img.src = product.image;
    }
    setSelectedProduct(product);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setTimeout(() => setSelectedProduct(null), 300); // Clear after animation
  }, []);

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;

  // Preload first 6 product images
  useEffect(() => {
    if (data?.results) {
      data.results.slice(0, 6).forEach(product => {
        if (product.image) {
          const link = document.createElement('link');
          link.rel = 'preload';
          link.as = 'image';
          link.href = product.image;
          document.head.appendChild(link);
        }
      });
    }
  }, [data]);

  return (
    <div style={{ background: C.pageBg, minHeight: "100vh" }}>
      {/* ══════════════════════════════════════════════════════════════
          HERO SECTION - MENU (Full height)
          ══════════════════════════════════════════════════════════════ */}
      <div ref={heroRef} className="relative overflow-hidden" style={{ height: "100vh" }}>
        
        {/* Sticky Navbar with hours/location overlay */}
        <motion.div
          initial={{ y: 0 }}
          className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
          style={{
            background: mounted && isScrolled ? "rgba(26,7,16,0.98)" : "transparent",
            backdropFilter: mounted && isScrolled ? "blur(12px)" : "none",
            borderBottom: mounted && isScrolled ? "1px solid rgba(185,101,63,0.3)" : "none",
            boxShadow: mounted && isScrolled ? "0 2px 12px rgba(16,4,10,0.08)" : "none",
          }}
        >
          <div className="relative flex h-[72px] items-center justify-between px-6 sm:px-8 lg:px-10">
            {/* Left: Logo */}
            <Link href="/" className="leading-none">
              <BrandLogo />
            </Link>

            <HeaderInfo />

            {/* Right: Hamburger */}
            <button onClick={() => setMenuOpen(true)}
              className="flex flex-col gap-1.5 p-2 rounded"
              aria-label="Open menu">
              <span className="block w-7 h-0.5 rounded-full transition-colors duration-500" 
                style={{ background: "#FFF6F8" }} />
              <span className="block w-7 h-0.5 rounded-full transition-colors duration-500" 
                style={{ background: "#FFF6F8" }} />
              <span className="block w-5 h-0.5 rounded-full transition-colors duration-500" 
                style={{ background: "#FFF6F8" }} />
            </button>
          </div>
        </motion.div>

        {/* Background */}
        <motion.div style={{ scale: heroScale, willChange: "transform" }} className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute inset-0" style={{ background: "#10040A", zIndex: 0 }} />
          
          {/* Video */}
          <div className="absolute inset-0" style={{ zIndex: 5, transform: 'translate3d(0, 0, 0)' }}>
            <video
              autoPlay muted loop playsInline preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              className="absolute inset-0 w-full h-full object-cover"
              style={{ 
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}>
              <source src="/hero section/cookies.mp4" type="video/mp4" />
            </video>
          </div>
          
          <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 9, background: "rgba(16,4,10,0.32)" }} />
          <div className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none" style={{ zIndex: 9,
            background: "linear-gradient(to top, rgba(16,4,10,0.70) 0%, rgba(16,4,10,0.25) 55%, transparent 100%)" }} />
        </motion.div>

        {/* Content */}
        <motion.div style={{ opacity: heroOpacity, zIndex: 20 }} className="absolute inset-0 flex flex-col">
          
          {/* Center: Headline */}
          <div className="flex-1 flex items-center justify-center px-4">
            <h1 className="font-display uppercase text-center leading-[0.9]"
              style={{ fontSize: "clamp(3rem,11.5vw,10rem)", color: "#FFF6F8", letterSpacing: "-0.02em",
                textShadow: "0 2px 24px rgba(16,4,10,0.18)" }}>
              Hungry?<br />Order Cookies.
            </h1>
          </div>
        </motion.div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MAIN CONTENT - Products section
          ══════════════════════════════════════════════════════════════ */}
      <div id="products">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* ── Tab switcher (top right) ────────────────────────────────── */}
        <div className="flex justify-between items-center mb-8">
          {/* Mobile filter toggle */}
          <button className="md:hidden flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg"
            style={{ background: C.card, border: `1px solid ${C.borderM}`, color: C.head }}
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}>
            <SlidersHorizontal size={14} strokeWidth={1.8} /> Filters
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            ALL PRODUCTS
            ══════════════════════════════════════════════════════════════ */}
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data?.results.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isWishlisted={wishlisted.has(product.id)}
                        onWishlistToggle={handleWishlist}
                        onImageClick={handleImageClick}
                      />
                    ))}
                  </div>
                  <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
                </>
              )}
            </div>
          </div>
      </main>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MOBILE MENU OVERLAY
          ══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            transition={{ duration:0.35, ease:"easeInOut" }}
            className="fixed inset-0 flex flex-col" style={{ background:"#1A0710", zIndex:100 }}>

            {/* Top bar */}
            <div className="flex items-center justify-between px-6 sm:px-10 pt-6 pb-4 shrink-0">
              <Link href="/" onClick={() => setMenuOpen(false)}>
                <div className="flex items-baseline gap-0">
                  <BrandLogo size={28} />
                </div>
              </Link>
              <button onClick={() => setMenuOpen(false)} className="p-2 text-2xl leading-none"
                style={{ color:"#FFF6F8", fontFamily:"var(--font-display), Georgia, serif" }} aria-label="Close">✕</button>
            </div>

            {/* Centre: nav links + floating photos */}
            <div className="flex-1 relative flex items-center justify-center overflow-hidden">
              {/* Left photo */}
              <motion.div initial={{ opacity:0, rotate:-8, x:-40 }} animate={{ opacity:1, rotate:-6, x:0 }}
                transition={{ delay:0.2, duration:0.6, ease:[0.22,1,0.36,1] }}
                className="absolute left-6 sm:left-16 top-1/2 -translate-y-1/2 w-32 sm:w-44 h-40 sm:h-56 rounded-2xl overflow-hidden shadow-xl"
                style={{ transformOrigin:"bottom right" }}>
                <Image
                  src="/section/section1.jpg"
                  alt="Bakery treats"
                  fill
                  sizes="(max-width: 640px) 128px, 176px"
                  quality={75}
                  className="object-cover"
                />
              </motion.div>

              {/* Right photo */}
              <motion.div initial={{ opacity:0, rotate:8, x:40 }} animate={{ opacity:1, rotate:5, x:0 }}
                transition={{ delay:0.25, duration:0.6, ease:[0.22,1,0.36,1] }}
                className="absolute right-6 sm:right-16 top-1/2 -translate-y-1/2 w-32 sm:w-44 h-40 sm:h-56 rounded-2xl overflow-hidden shadow-xl"
                style={{ transformOrigin:"bottom left" }}>
                <Image
                  src="/section/section2.jpeg"
                  alt="Fresh bread"
                  fill
                  sizes="(max-width: 640px) 128px, 176px"
                  quality={75}
                  className="object-cover"
                />
              </motion.div>

              {/* Nav links */}
              <nav className="text-center relative z-10">
                {[
                  { href:"/",             label:"Home" },
                  { href:"/products",     label:"Menu" },
                  { href:"/classes",      label:"Classes" },
                  { href:"/instructors",  label:"Instructors" },
                  { href:"/about",        label:"About" },
                ].map(({ href, label }, i) => (
                  <motion.div key={href}
                    initial={{ opacity:0, y:28 }} animate={{ opacity:1, y:0 }}
                    transition={{ delay:0.1 + i*0.08, duration:0.5, ease:[0.22,1,0.36,1] }}>
                    <Link href={href} onClick={() => setMenuOpen(false)}>
                      <motion.span className="block font-display uppercase cursor-pointer"
                        style={{ fontSize:"clamp(2.4rem,7vw,5.5rem)", color:"#FFF6F8", lineHeight:1.08 }}
                        whileHover={{ color:"#D15A7B", x:8 }} transition={{ duration:0.14 }}>
                        {label}
                      </motion.span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </div>

            {/* Bottom bar */}
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
              transition={{ delay:0.5, duration:0.5 }}
              className="flex items-end justify-between px-6 sm:px-10 pb-8 gap-4 flex-wrap shrink-0">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color:C.rose }}>Locations</p>
                <p className="text-xs font-semibold leading-relaxed" style={{ color:"#FFF6F8" }}>
                  Fhulbari-11, Pokhara<br />Gandaki Province, Nepal
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color:C.rose }}>Open Hours</p>
                <p className="text-xs font-semibold leading-relaxed" style={{ color:"#FFF6F8" }}>
                  MON–FRI &nbsp; 7:00 AM – 8:00 PM<br />SAT–SUN &nbsp; 8:00 AM – 6:00 PM
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={modalOpen}
        onClose={handleCloseModal}
      />

      <Footer />
    </div>
  );
}

export default function ProductsPage() {
  return <ProductsContent />;
}
