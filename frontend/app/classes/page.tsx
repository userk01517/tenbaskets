"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import Footer from "@/components/Footer";
import BrandLogo from "@/components/BrandLogo";
import HeaderInfo from "@/components/HeaderInfo";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/catalog/Pagination";
import ClassModal from "@/components/classes/ClassModal";
import { classesService } from "@/services/classesService";
import { mockClasses } from "@/data/mockClasses";
import {
  BakingClassSummary,
  CLASS_LEVEL_LABELS,
  CLASS_LEVEL_COLORS,
  CLASS_MODE_LABELS,
  ClassLevel,
  ClassMode,
} from "@/types/classes";
import { PaginatedResponse } from "@/types/catalog";

const LEVELS: ClassLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

function ClassCard({ cls, onClick }: { cls: BakingClassSummary; onClick: (cls: BakingClassSummary) => void }) {
  return (
    <div className="group flex flex-col">
      {/* Cover image card */}
      <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] shadow-sm hover:shadow-md transition-shadow overflow-hidden mb-3">
        <button onClick={() => onClick(cls)} className="block w-full text-left cursor-pointer">
          <div className="relative h-64 bg-[#1A0710] overflow-hidden">
            {cls.cover_image ? (
              <Image
                src={cls.cover_image}
                alt={cls.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl">
                🎓
              </div>
            )}
            {/* Badges on image */}
            <div className="absolute top-3 left-3 flex gap-1.5">
              <span 
                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${CLASS_LEVEL_COLORS[cls.level]}`}
                style={{
                  fontFamily: "var(--font-body)",
                }}
              >
                {CLASS_LEVEL_LABELS[cls.level]}
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* Info - Outside Image */}
      <div className="flex items-start justify-between gap-2">
        <button onClick={() => onClick(cls)} className="flex-1 text-left">
          <h3 className="font-semibold text-lg leading-snug transition-colors hover:text-[#D15A7B]"
            style={{ color: "#FFF6F8", fontFamily: "var(--font-body)" }}>
            {cls.title}
          </h3>
        </button>
        <div className="flex flex-col items-end shrink-0">
          <span className="text-lg font-bold whitespace-nowrap" style={{ color: "#FFF6F8", fontFamily: "var(--font-body)" }}>
            Rs. {parseFloat(cls.price).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Session and Duration Info */}
      <div className="flex items-center justify-between mt-2">
        <p className="text-sm" style={{ color: "#C59BA8", fontFamily: "var(--font-body)" }}>
          {cls.duration_minutes} min
        </p>
        {cls.upcoming_session_count > 0 ? (
          <span className="text-xs bg-[#F8E1E7] text-[#761634] px-2 py-1 rounded-full font-medium">
            {cls.upcoming_session_count} session{cls.upcoming_session_count > 1 ? "s" : ""}
          </span>
        ) : (
          <span className="text-xs bg-[#3A1120] text-[#C59BA8] px-2 py-1 rounded-full">
            No upcoming sessions
          </span>
        )}
      </div>
    </div>
  );
}

export default function ClassesPage() {
  const [data, setData] = useState<PaginatedResponse<BakingClassSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState<BakingClassSummary | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacityRaw = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const heroOpacity = useSpring(heroOpacityRaw, { stiffness: 200, damping: 40, mass: 0.2 });
  const heroScaleRaw = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const heroScale = useSpring(heroScaleRaw, { stiffness: 180, damping: 35, mass: 0.2 });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClassClick = (cls: BakingClassSummary) => {
    setSelectedClass(cls);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setTimeout(() => setSelectedClass(null), 300);
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search]);

  useEffect(() => {
    setLoading(true);
    
    // Use mock data with filtering
    setTimeout(() => {
      let filtered = [...mockClasses];
      
      // Apply search filter
      if (debouncedSearch) {
        filtered = filtered.filter(cls => 
          cls.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          cls.description.toLowerCase().includes(debouncedSearch.toLowerCase())
        );
      }
      
      // Apply level filter
      if (level) {
        filtered = filtered.filter(cls => cls.level === level);
      }
      
      // Pagination
      const PAGE_SIZE = 12;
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
  }, [debouncedSearch, level, page]);

  const totalPages = data ? Math.ceil(data.count / 12) : 0;

  return (
    <div style={{ background: "#1A0710", minHeight: "100vh" }}>
      {/* ══════════════════════════════════════════════════════════════
          HERO SECTION
          ══════════════════════════════════════════════════════════════ */}
      <div ref={heroRef} className="relative overflow-hidden" style={{ height: "100vh" }}>
        
        {/* Sticky Navbar */}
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
            {/* Logo */}
            <Link href="/" className="leading-none">
              <BrandLogo />
            </Link>

            <HeaderInfo />

            {/* Hamburger */}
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
          <div className="flex-1 flex items-center justify-center px-4">
            <h1 className="font-display uppercase text-center leading-[0.9]"
              style={{ fontSize: "clamp(3rem,11.5vw,10rem)", color: "#FFF6F8", letterSpacing: "-0.02em",
                textShadow: "0 2px 24px rgba(16,4,10,0.18)" }}>
              Learn to Bake.<br />Create Magic.
            </h1>
          </div>
        </motion.div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          CLASSES SECTION
          ══════════════════════════════════════════════════════════════ */}
      <div id="classes">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#FFF6F8]">Baking Classes</h1>
          {data && <p className="text-sm text-[#C59BA8] mt-0.5">{data.count} class{data.count !== 1 ? "es" : ""}</p>}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search classes…"
            className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
          />
          <select
            value={level}
            onChange={(e) => { setLevel(e.target.value); setPage(1); }}
            className="px-3 py-2.5 text-sm rounded-xl border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
          >
            <option value="">All levels</option>
            {LEVELS.map((l) => <option key={l} value={l}>{CLASS_LEVEL_LABELS[l]}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64"><Spinner /></div>
        ) : data?.results.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🎓</div>
            <h3 className="text-lg font-semibold text-[#F1C0CC] mb-2">No classes found</h3>
            <p className="text-[#C59BA8] text-sm">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data?.results.map((cls) => <ClassCard key={cls.id} cls={cls} onClick={handleClassClick} />)}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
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
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color:"#D15A7B" }}>Locations</p>
                <p className="text-xs font-semibold leading-relaxed" style={{ color:"#FFF6F8" }}>
                  Fhulbari-11, Pokhara<br />Gandaki Province, Nepal
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color:"#D15A7B" }}>Open Hours</p>
                <p className="text-xs font-semibold leading-relaxed" style={{ color:"#FFF6F8" }}>
                  MON-FRI &nbsp; 7:00 AM - 8:00 PM<br />SAT-SUN &nbsp; 8:00 AM - 6:00 PM
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Class Detail Modal */}
      <ClassModal
        classData={selectedClass}
        isOpen={modalOpen}
        onClose={handleCloseModal}
      />

      <Footer />
    </div>
  );
}
