"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion, useScroll, useTransform, useInView, AnimatePresence, useSpring,
} from "framer-motion";
import {
  ShoppingBag, CalendarDays, MapPin, Clock, ChevronRight,
  Wheat, FlameKindling, Thermometer, Star, ArrowRight,
  BookOpen, Award, Coffee, UtensilsCrossed, Images, Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { catalogService } from "@/services/catalogService";
import { classesService } from "@/services/classesService";
import { Product } from "@/types/catalog";
import { BakingClassSummary, CLASS_LEVEL_LABELS } from "@/types/classes";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

// ── Espresso Café Palette ─────────────────────────────────────────────────────
const C = {
  pageBg:   "#F5ECD7",   // warm parchment
  card:     "#FDF6EC",   // cream card
  borderL:  "#EDD9BA",   // soft tan border
  borderM:  "#D4A574",   // mid tan border
  muted:    "#8B6F5E",   // muted warm brown
  sage100:  "#F5DDD4",   // blush light (replaces sage100)
  sage300:  "#D4A574",   // warm tan (replaces sage300)
  sage400:  "#C4846A",   // dusty rose (replaces sage400)
  sage500:  "#A86848",   // terracotta (replaces sage500)
  olive500: "#2C1810",   // espresso dark (primary buttons)
  olive600: "#1A0F08",   // near-black espresso
  olive800: "#2C1810",   // headings
  olive900: "#120A05",   // footer / hero bg
  cream:    "#F5ECD7",   // parchment
  offwhite: "#FDF6EC",   // cream white
  gold:     "#C49A4A",   // warm gold accent
  rose:     "#C4846A",   // dusty rose CTA
};

// ══════════════════════════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════════════════════════

function FadeUp({ children, delay = 0, className = "", direction = "up" }: {
  children: React.ReactNode; delay?: number; className?: string; direction?: "up"|"left"|"right";
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: direction === "up" ? 30 : 0, x: direction === "right" ? 36 : direction === "left" ? -36 : 0 }}
      animate={inView ? { opacity: 1, y: 0, x: 0 } : {}}
      transition={{ duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let v = 0; const step = (to / 1600) * 16;
    const t = setInterval(() => {
      v += step;
      if (v >= to) { setN(to); clearInterval(t); } else setN(Math.floor(v));
    }, 16);
    return () => clearInterval(t);
  }, [inView, to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

import { LucideIcon } from "lucide-react";

/** Hover-only gold CTA button */
function CtaButton({ label, Icon, href, anchor }: {
  label: string;
  Icon: LucideIcon;
  href: string;
  anchor?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const inner = (
    <motion.span
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ scale:1.03, y:-2 }}
      whileTap={{ scale:0.97 }}
      className="btn-ripple inline-flex items-center gap-2.5 px-5 py-3 font-bold text-sm rounded-2xl cursor-pointer"
      style={{
        background: hovered ? "#C49A4A" : "rgba(196,154,74,0.15)",
        color: hovered ? "#120A05" : "#FDF6EC",
        border: "1px solid rgba(196,154,74,0.4)",
        transition: "background 0.2s ease, color 0.2s ease",
      }}>
      <Icon size={15} strokeWidth={2} />
      {label}
    </motion.span>
  );
  return anchor
    ? <a href={href}>{inner}</a>
    : <Link href={href}>{inner}</Link>;
}

/** Word-by-word stagger — pure Framer Motion */
function StaggerLine({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", lineHeight: 1.08 }}>
          <motion.span
            style={{ display: "block" }}
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1.0, delay: delay + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {word}
          </motion.span>
        </span>
      )).reduce((acc: React.ReactNode[], el, i, arr) => {
        acc.push(el);
        if (i < arr.length - 1) acc.push(<span key={`sp-${i}`}>&nbsp;</span>);
        return acc;
      }, [])}
    </>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TICKER — Framer Motion, guaranteed seamless
// ══════════════════════════════════════════════════════════════════════════════
const TICKER_ITEMS = [
  "Artisan Sourdough", "Dark Chocolate Cake", "Cardamom Scroll",
  "Pistachio Croissant", "Honey Almond Tart", "Nepal Bread Basket",
  "Butter Brioche", "Eggless Mango Cake",
];

function Ticker() {
  // Two identical sets side by side — CSS animates the pair by -50%
  // giving a perfectly seamless loop with zero JS per frame
  const set = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div
      className="w-full overflow-hidden py-2.5 border-b select-none"
      style={{ background: C.olive900, borderColor: "#2E3318" }}
    >
      {/* ticker-wrap holds two identical rows; CSS moves it by -50% */}
      <div className="ticker-wrap">
        {/* Row rendered twice so -50% always lands on the duplicate */}
        {[0, 1].map((row) => (
          <div key={row} className="ticker-row">
            {set.map((item, i) => (
              <span
                key={i}
                className="text-[11px] font-bold tracking-[0.18em] uppercase inline-flex items-center gap-3 shrink-0 whitespace-nowrap px-6"
                style={{ color: C.sage300 }}
              >
                <span style={{ color: C.sage500 }}>✦</span>{item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PARTICLES — Framer Motion, bottom-to-top float
// ══════════════════════════════════════════════════════════════════════════════
// Reduced to 6 particles — lighter on low-end devices
const PTCL = [
  { w:3, l:"8%",  dur:24, del:0,  dx:16  },
  { w:2, l:"28%", dur:30, del:5,  dx:-14 },
  { w:3, l:"50%", dur:22, del:9,  dx:18  },
  { w:2, l:"68%", dur:28, del:3,  dx:-12 },
  { w:4, l:"82%", dur:26, del:7,  dx:10  },
  { w:2, l:"94%", dur:32, del:12, dx:-18 },
];

function Particles() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 12 }}>
      {PTCL.map((p, i) => (
        <motion.div key={i}
          className="absolute rounded-full"
          style={{ width: p.w, height: p.w, left: p.l, background: "#D4A574", willChange: "transform, opacity" }}
          initial={{ bottom: -8, x: 0, opacity: 0 }}
          animate={{ bottom: "105%", x: p.dx, opacity: [0, 0.45, 0.35, 0] }}
          transition={{ duration: p.dur, delay: p.del, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PODCAST BAR
// ══════════════════════════════════════════════════════════════════════════════
function PodcastBar() {
  const [playing, setPlaying] = useState(false);
  const heights = [45,70,35,80,55,65,30,75,50,60,40,85,45,70,35,80,55,65,30,75,50,60,40,85];
  return (
    <section className="border-b" style={{ background: "#1C1F0F", borderColor: "#2E3318" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-6 flex-wrap">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded"
            style={{ background: C.olive600, color: C.cream }}>NEW EPISODE</span>
          <span className="text-xs font-semibold" style={{ color: C.sage300 }}>Bakehouse Radio</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate" style={{ color: C.offwhite }}>
            "The Sourdough Song: Listen to the Crust Crackle"
          </p>
          <p className="text-xs mt-0.5" style={{ color: C.sage500 }}>
            Our head baker walks you through the science of fermentation and flavour.
          </p>
        </div>
        {/* Animated waveform */}
        <div className="hidden sm:flex items-end gap-0.5 h-8 shrink-0">
          {heights.map((h, i) => (
            <motion.div key={i} className="w-0.5 rounded-full origin-bottom"
              style={{ height: `${h}%`, background: playing ? C.olive500 : C.sage500 }}
              animate={playing ? { scaleY: [0.4, 1, 0.4] } : { scaleY: 0.5 }}
              transition={playing
                ? { duration: 0.6 + (i % 5) * 0.14, delay: i * 0.04, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.3 }}
            />
          ))}
        </div>
        <motion.button whileTap={{ scale: 0.9 }} onClick={() => setPlaying(p => !p)}
          className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: playing ? C.olive500 : C.sage500 }}>
          {playing
            ? <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" style={{ color: C.cream }}><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
            : <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24" style={{ color: C.cream }}><path d="M8 5v14l11-7z"/></svg>
          }
        </motion.button>
        <Link href="/classes" className="hidden sm:flex items-center gap-1 text-xs font-semibold" style={{ color: C.sage400 }}>
          Explore interactive rituals &amp; workshops →
        </Link>
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PRODUCT CARD
// ══════════════════════════════════════════════════════════════════════════════
function FreshCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const [adding, setAdding] = useState(false);
  const [hovered, setHovered] = useState(false);
  const hasDisc = product.discount_price !== null && parseFloat(product.discount_price) < parseFloat(product.price);
  const pct = hasDisc ? Math.round(((parseFloat(product.price) - parseFloat(product.discount_price!)) / parseFloat(product.price)) * 100) : 0;
  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error("Log in to add to cart"); return; }
    setAdding(true);
    try { await addItem(product.id, 1); toast.success(`${product.name} added!`); }
    catch { toast.error("Could not add to cart."); }
    finally { setAdding(false); }
  };
  return (
    <Link href={`/products/${product.slug}`}>
      <motion.div onHoverStart={() => setHovered(true)} onHoverEnd={() => setHovered(false)}
        className="rounded-2xl overflow-hidden border flex flex-col cursor-pointer group"
        style={{ background: C.offwhite, borderColor: C.borderL }}
        whileHover={{ y: -6, boxShadow: "0 24px 48px -12px rgba(44,24,16,0.18)" }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}>
        <div className="relative h-52 overflow-hidden" style={{ background: C.borderL }}>
          {product.image
            ? <Image src={product.image} alt={product.name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="33vw" quality={75} loading="lazy" />
            : <div className="w-full h-full flex items-center justify-center text-6xl">🧁</div>}
          <div className="absolute top-3 left-3 flex gap-1.5">
            {hasDisc && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: C.olive500, color: C.cream }}>-{pct}%</span>}
            {!product.in_stock && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(155,44,44,0.9)", color: C.cream }}>Sold Out</span>}
            {product.dietary_info !== "NONE" && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: C.sage500, color: C.cream }}>{product.dietary_info.replace("_"," ")}</span>}
          </div>
          <AnimatePresence>
            {hovered && (
              <motion.div initial={{ opacity:0,y:10 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,y:10 }} transition={{ duration: 0.18 }}
                className="absolute bottom-3 left-3 right-3">
                <button onClick={handleAdd} disabled={!product.in_stock || adding}
                  className="w-full py-2 text-xs font-bold rounded-xl disabled:opacity-50"
                  style={{ background: C.olive500, color: C.cream }}>
                  {adding ? "Adding…" : product.in_stock ? "Quick Add →" : "Out of Stock"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="p-4 flex flex-col flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-1" style={{ color: C.sage500 }}>{product.category?.name ?? "Bakery"}</p>
          <h3 className="font-bold text-sm leading-snug mb-2 line-clamp-2 transition-colors" style={{ color: C.olive800 }}>{product.name}</h3>
          {product.description && <p className="text-xs leading-relaxed line-clamp-2 mb-3 flex-1" style={{ color: C.muted }}>{product.description}</p>}
          <div className="flex items-center justify-between mt-auto pt-2 border-t" style={{ borderColor: C.borderL }}>
            <div>
              <span className="font-black text-sm" style={{ color: C.olive800 }}>Rs. {parseFloat(product.final_price).toLocaleString()}</span>
              {hasDisc && <span className="text-xs line-through ml-1.5" style={{ color: C.muted }}>Rs. {parseFloat(product.price).toLocaleString()}</span>}
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full border" style={{ borderColor: C.borderM, color: C.sage500 }}>View →</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// STATIC FALLBACKS
// ══════════════════════════════════════════════════════════════════════════════
const MOCK_PRODUCTS = [
  { name: "Country Wild Blend Sourdough", cat: "Artisan Breads", price: "Rs. 640", emoji: "🍞", badge: "FRESHLY BAKED",   desc: "Stone-milled flour and 24hr cold fermented dough, slow baked for depth." },
  { name: "Provençal Pistachio Escargot",  cat: "Viennoiserie",   price: "Rs. 380", emoji: "🥐", badge: "VIENNOISERIE",    desc: "Buttery laminated dough with pistachio frangipane and honey glaze." },
  { name: "Cardamom Assorted Bun",         cat: "Sweet Rolls",    price: "Rs. 220", emoji: "🧁", badge: "MORNING SPECIAL", desc: "Warm cardamom-spiced rolls with an extra pull-apart softness." },
];
const PILLARS = [
  { Icon: Coffee,          label:"01 CRAFT",     title:"Bakery & Provisions",          desc:"Full selection of cold-fermented sourdoughs, premium pastries, fresh-milled grain breads and seasonal specials made daily.", items:["Free-range stone-milled grains","Cold-fermented 48hr loaves","Rotating seasonal specials"] },
  { Icon: UtensilsCrossed, label:"02 SPACE",     title:"Sutle Gourmand Café",           desc:"Seasonally focused café sourcing ethically grown coffee, rotating single-origin pours and house-made small plates.",        items:["Seasonal drop-in on reservations","Soft launch menu available"] },
  { Icon: Award,           label:"03 EDUCATION", title:"Baking Academy & Masterclasses",desc:"Hands-on immersive workshops and 1:1 mentorship for all levels, from beginner to professional.",                            items:["Weekend & weekday schedules","Certificate on completion","1:1 pro mentorship"] },
];

// ══════════════════════════════════════════════════════════════════════════════
// REVIEWS SECTION — testimonials, matches reference layout
// ══════════════════════════════════════════════════════════════════════════════
function ReviewsSection() {
  // No static reviews — will display customer reviews from backend when connected
  const reviews: { name:string; since:string; rating:number; text:string }[] = [];

  return (
    <section className="py-20 px-6 sm:px-10 lg:px-14" style={{ background: C.pageBg }}>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <FadeUp className="mb-14">
          <div className="flex items-start justify-between gap-8 flex-wrap">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] mb-4"
                style={{ color: C.rose }}>Testimonials</p>
              <h2 className="font-display font-black uppercase leading-[0.9]"
                style={{ fontSize:"clamp(2.4rem,6vw,4.5rem)", color:C.olive800, letterSpacing:"-0.02em" }}>
                Words from<br />our guests
              </h2>
            </div>
            <p className="text-sm leading-relaxed max-w-xs self-end text-right"
              style={{ color:C.muted }}>
              A few kind words from the people<br />
              who make TenBaskets special.
            </p>
          </div>
        </FadeUp>

        {/* Empty state — reviews will appear here once customers submit them */}
        {reviews.length === 0 ? (
          <FadeUp>
            <div className="rounded-2xl py-16 text-center border border-dashed"
              style={{ borderColor: C.borderM, background: C.offwhite }}>
              <div className="text-4xl mb-4 opacity-30">⭐</div>
              <p className="font-semibold text-sm mb-1" style={{ color: C.olive800 }}>
                No reviews yet
              </p>
              <p className="text-xs" style={{ color: C.muted }}>
                Customer reviews will appear here once submitted.
              </p>
            </div>
          </FadeUp>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {reviews.map((review, i) => (
              <FadeUp key={i} delay={i * 0.1}>
                <motion.div whileHover={{ y:-4 }}
                  transition={{ type:"spring", stiffness:300, damping:24 }}
                  className="p-7 rounded-2xl flex flex-col gap-4 h-full"
                  style={{ background:C.offwhite, border:`1px solid ${C.borderL}` }}>
                  <div className="flex gap-1">
                    {Array.from({ length: review.rating }).map((_, s) => (
                      <svg key={s} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" style={{ color:C.rose }}>
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                    ))}
                  </div>
                  <p className="font-display font-bold leading-snug flex-1"
                    style={{ fontSize:"clamp(1rem,1.6vw,1.2rem)", color:C.olive800 }}>
                    &ldquo;{review.text}&rdquo;
                  </p>
                  <div className="pt-3 border-t" style={{ borderColor:C.borderL }}>
                    <p className="text-xs font-black uppercase tracking-widest" style={{ color:C.olive800 }}>{review.name}</p>
                    <p className="text-[10px] mt-0.5" style={{ color:C.muted }}>{review.since}</p>
                  </div>
                </motion.div>
              </FadeUp>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// BENTO GRID — opening hours + location + photos, exact reference layout
// ══════════════════════════════════════════════════════════════════════════════
function BentoGrid() {
  return (
    <section className="px-5 py-5" style={{ background: C.pageBg }}>
      <div>
        <div
          className="grid"
          style={{
            gridTemplateColumns: "1fr 2fr 1.1fr",
            gridTemplateRows: "1fr 1fr",
            gap: "10px",
            alignItems: "stretch",
          }}
        >

          <div style={{ gridRow:"1/3" }}>
            <FadeUp direction="left" className="h-full">
              <div className="w-full h-full relative rounded-2xl overflow-hidden" style={{ minHeight:"460px" }}>
                <Image
                  src="/home/k2.jpg"
                  alt="Coffee and bakery"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  quality={85}
                  priority
                />
              </div>
            </FadeUp>
          </div>

          <FadeUp delay={0.1} className="rounded-2xl overflow-hidden">
            <div className="w-full h-full relative overflow-hidden rounded-2xl" style={{ minHeight:"220px" }}>
              <Image
                src="/home/k1.jpg"
                alt="TenBaskets Bakehouse interior"
                fill
                className="object-cover"
                quality={85}
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </FadeUp>

          <FadeUp delay={0.15} className="h-full">
            <div className="rounded-2xl p-7 flex flex-col justify-between h-full"
              style={{ background:C.offwhite, minHeight:"220px" }}>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] mb-5" style={{ color:C.rose }}>Opening Hours</p>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color:C.muted }}>Bakehouse</p>
                    <p className="font-display font-black uppercase text-base leading-snug" style={{ color:C.olive800 }}>MON–FRI &nbsp; 6:00 AM – 6:00 PM</p>
                    <p className="font-display font-black uppercase text-base leading-snug" style={{ color:C.olive800 }}>SAT–SUN &nbsp; 7:00 AM – 5:00 PM</p>
                  </div>
                  <div className="pt-3 border-t" style={{ borderColor:C.borderL }}>
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color:C.muted }}>Baking Class</p>
                    <p className="font-display font-black uppercase text-base leading-snug" style={{ color:C.olive800 }}>MON–FRI &nbsp; 7:00 AM – 8:00 PM</p>
                    <p className="font-display font-black uppercase text-base leading-snug" style={{ color:C.olive800 }}>SAT–SUN &nbsp; 8:00 AM – 6:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.2} className="h-full">
            <div className="rounded-2xl p-7 flex flex-col justify-between relative overflow-hidden h-full"
              style={{ background:C.olive800, minHeight:"220px" }}>
              <svg className="absolute right-0 top-0 h-full w-1/2 opacity-20" viewBox="0 0 200 200" fill="none">
                <line x1="40"  y1="0"   x2="40"  y2="200" stroke="#D4B896" strokeWidth="1"/>
                <line x1="80"  y1="0"   x2="80"  y2="200" stroke="#D4B896" strokeWidth="1"/>
                <line x1="120" y1="0"   x2="120" y2="200" stroke="#D4B896" strokeWidth="1"/>
                <line x1="160" y1="0"   x2="160" y2="200" stroke="#D4B896" strokeWidth="1"/>
                <line x1="0"   y1="40"  x2="200" y2="40"  stroke="#D4B896" strokeWidth="1"/>
                <line x1="0"   y1="80"  x2="200" y2="80"  stroke="#D4B896" strokeWidth="1"/>
                <line x1="0"   y1="120" x2="200" y2="120" stroke="#D4B896" strokeWidth="1"/>
                <line x1="0"   y1="160" x2="200" y2="160" stroke="#D4B896" strokeWidth="1"/>
                <circle cx="110" cy="95" r="6" fill="#C4846A"/>
                <line x1="110" y1="101" x2="110" y2="115" stroke="#C4846A" strokeWidth="2"/>
              </svg>
              <div className="relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-3" style={{ color:C.sage300 }}>Find us here</p>
                <p className="font-bold text-lg leading-snug" style={{ color:C.offwhite }}>
                  Fhulbari-11, Pokhara<br />Gandaki Province, Nepal
                </p>
                <div className="mt-3 space-y-1">
                  <p className="text-xs" style={{ color:"rgba(253,246,236,0.6)" }}>🏪 10Baskets Bakehouse — Daily 6:00 AM – 6:00 PM</p>
                  <p className="text-xs" style={{ color:"rgba(253,246,236,0.6)" }}>🎓 Baking Class — Daily 7:00 AM – 8:00 PM</p>
                </div>
              </div>
              <div className="relative z-10 mt-6">
                <a href="https://maps.app.goo.gl/NGyRLZHcS1GqtW936" target="_blank" rel="noopener noreferrer">
                  <motion.div whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
                    className="inline-flex items-stretch overflow-hidden cursor-pointer"
                    style={{ border:`2px solid ${C.offwhite}` }}>
                    <span className="px-4 py-2.5 text-xs font-bold uppercase tracking-widest" style={{ color:C.offwhite }}>Get Directions</span>
                    <span className="flex items-center justify-center px-3" style={{ background:C.offwhite, color:C.olive800 }}>
                      <ArrowRight size={14} strokeWidth={2.5} />
                    </span>
                  </motion.div>
                </a>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.25} className="rounded-2xl overflow-hidden">
            <div className="w-full h-full relative rounded-2xl overflow-hidden" style={{ minHeight:"220px" }}>
              <Image
                src="/home/k3.jpg"
                alt="Café seating area"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
                quality={85}
                priority
              />
            </div>
          </FadeUp>

        </div>
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// IMAGE MARQUEE — 6 images flowing left, infinite, smooth, GPU composited
// ══════════════════════════════════════════════════════════════════════════════
const MARQUEE_IMAGES = [
  { img:"/loop/l1.jpg", label:"Bakery scene 1" },
  { img:"/loop/l2.jpg", label:"Bakery scene 2" },
  { img:"/loop/l3.jpg", label:"Bakery scene 3" },
  { img:"/loop/l4.jpg", label:"Bakery scene 4" },
  { img:"/loop/l5.jpg", label:"Bakery scene 5" },
  { img:"/loop/l6.jpg", label:"Bakery scene 6" },
];

function ImageMarquee() {
  // 4× duplication — CSS animates -50% = seamless loop of 2 sets
  const all = [
    ...MARQUEE_IMAGES, ...MARQUEE_IMAGES,
    ...MARQUEE_IMAGES, ...MARQUEE_IMAGES,
  ];

  return (
    <section className="overflow-hidden pb-0" style={{ background: C.pageBg }}>
      {/* image-marquee-track CSS class handles the animation */}
      <div className="image-marquee-track flex gap-5" style={{ width: "max-content" }}>
        {all.map((img, i) => (
          <div
            key={i}
            className="marquee-card shrink-0 rounded-2xl overflow-hidden relative cursor-pointer"
            style={{
              width:  "clamp(220px, 22vw, 300px)",
              height: "clamp(260px, 26vw, 340px)",
              flexShrink: 0,
            }}
          >
            <Image
              src={img.img}
              alt={img.label}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, 25vw"
              quality={70}
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MENU SECTION — "From Our Menu" — 6 random products, reference layout
// ══════════════════════════════════════════════════════════════════════════════
function MenuSection({ products }: { products: Product[] }) {
  // Show only products from backend — no mock data
  const items = products.length >= 6
    ? [...products].sort(() => Math.random() - 0.5).slice(0, 6)
    : products;

  return (
    <section className="py-20 px-4 sm:px-8 lg:px-12" style={{ background: C.pageBg }}>
      <div className="max-w-7xl mx-auto">

        {/* ── Header ────────────────────────────────────────────── */}
        <FadeUp className="mb-12">
          <div className="flex items-start justify-between gap-8 flex-wrap">
            {/* Left */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] mb-3"
                style={{ color: C.rose }}>Our Menu</p>
              <h2 className="font-display font-black uppercase leading-[0.9]"
                style={{ fontSize:"clamp(2.2rem,6vw,4.5rem)", color:C.olive800, letterSpacing:"-0.02em" }}>
                From Our Menu
              </h2>
            </div>
            {/* Right */}
            <p className="text-sm leading-relaxed max-w-xs text-right self-end"
              style={{ color: C.muted }}>
              Freshly baked breads, flaky pastries,<br />
              and little treats for every kind of craving.
            </p>
          </div>
        </FadeUp>

        {/* Empty state or items grid */}
        {items.length === 0 ? (
          <FadeUp>
            <div className="rounded-2xl py-16 text-center border border-dashed"
              style={{ borderColor: C.borderM, background: C.offwhite }}>
              <div className="text-4xl mb-4 opacity-30">🍞</div>
              <p className="font-semibold text-sm mb-1" style={{ color: C.olive800 }}>
                No menu items yet
              </p>
              <p className="text-xs" style={{ color: C.muted }}>
                Products will appear here once added from the admin panel.
              </p>
            </div>
          </FadeUp>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {items.map((item, i) => (
              <FadeUp key={"menu-" + i} delay={i * 0.07}>
                <Link href={`/products/${item.slug}`}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type:"spring", stiffness:300, damping:24 }}
                    className="group cursor-pointer"
                  >
                    {/* Image */}
                    <div
                      className="w-full overflow-hidden rounded-xl mb-4"
                      style={{ aspectRatio:"4/3", background:`linear-gradient(135deg, ${C.borderL}, #C4846A)` }}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-6xl">
                          🧁
                        </div>
                      )}
                    </div>

                    {/* Info row */}
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <h3 className="font-display font-bold text-base leading-tight transition-colors group-hover:text-[#C4846A]"
                        style={{ color: C.olive800 }}>
                        {item.name}
                      </h3>
                      <span className="font-black text-sm shrink-0" style={{ color: C.olive800 }}>
                        Rs. {parseFloat(item.final_price).toLocaleString()}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs leading-relaxed line-clamp-2" style={{ color: C.muted }}>
                      {item.description || "Freshly made with care."}
                    </p>
                  </motion.div>
                </Link>
              </FadeUp>
            ))}
          </div>
        )}

        {/* View all — only show if items exist */}
        {items.length > 0 && (
          <FadeUp className="mt-12 text-center">
            <Link href="/products">
              <motion.span
              whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
              className="inline-flex items-stretch overflow-hidden rounded-xl cursor-pointer"
              style={{ border:`2px solid ${C.olive800}` }}>
              <span className="px-6 py-3 text-xs font-bold uppercase tracking-widest"
                style={{ color:C.olive800 }}>View Full Menu</span>
              <span className="flex items-center justify-center px-3"
                style={{ background:C.olive800, color:C.offwhite }}>
                <ArrowRight size={14} strokeWidth={2.5} />
              </span>
            </motion.span>
          </Link>
        </FadeUp>
        )}
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// BAKING CLASSES SECTION — 3 random classes
// ══════════════════════════════════════════════════════════════════════════════
function BakingClassesSection({ classes }: { classes: BakingClassSummary[] }) {
  // Show up to 3 random classes
  const displayClasses = classes.length >= 3
    ? [...classes].sort(() => Math.random() - 0.5).slice(0, 3)
    : classes;

  return (
    <section className="py-20 px-4 sm:px-8 lg:px-12" style={{ background: C.pageBg }}>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <FadeUp className="mb-12">
          <div className="flex items-start justify-between gap-8 flex-wrap">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] mb-3"
                style={{ color: C.rose }}>Learn & Create</p>
              <h2 className="font-display font-black uppercase leading-[0.9]"
                style={{ fontSize:"clamp(2.2rem,6vw,4.5rem)", color:C.olive800, letterSpacing:"-0.02em" }}>
                Book a Baking Class
              </h2>
            </div>
            <p className="text-sm leading-relaxed max-w-xs text-right self-end"
              style={{ color: C.muted }}>
              Hands-on workshops and masterclasses<br />
              for all skill levels.
            </p>
          </div>
        </FadeUp>

        {/* Empty state or classes grid */}
        {displayClasses.length === 0 ? (
          <FadeUp>
            <div className="rounded-2xl py-16 text-center border border-dashed"
              style={{ borderColor: C.borderM, background: C.offwhite }}>
              <div className="text-4xl mb-4 opacity-30">🎓</div>
              <p className="font-semibold text-sm mb-1" style={{ color: C.olive800 }}>
                No classes available yet
              </p>
              <p className="text-xs" style={{ color: C.muted }}>
                Baking classes will appear here once added from the admin panel.
              </p>
            </div>
          </FadeUp>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayClasses.map((cls, i) => (
              <FadeUp key={cls.id} delay={i * 0.1}>
                <Link href={`/classes/${cls.slug}`}>
                  <motion.div
                    whileHover={{ y: -6, boxShadow: "0 20px 40px -10px rgba(44,24,16,0.18)" }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="rounded-2xl overflow-hidden border group cursor-pointer flex flex-col h-full"
                    style={{ background: C.offwhite, borderColor: C.borderL }}
                  >
                    {/* Cover Image */}
                    <div className="relative h-48 overflow-hidden" style={{ background: "linear-gradient(135deg,#C4846A,#8C6420)" }}>
                      {cls.cover_image ? (
                        <Image
                          src={cls.cover_image}
                          alt={cls.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-6xl">
                          🎓
                        </div>
                      )}
                      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(26,15,8,0.6) 0%, transparent 60%)" }} />
                      <div className="absolute bottom-3 left-3 flex gap-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: C.olive500, color: C.cream }}>
                          {CLASS_LEVEL_LABELS[cls.level]}
                        </span>
                        {cls.upcoming_session_count > 0 && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: "rgba(212,223,203,0.85)", color: C.olive800 }}>
                            {cls.upcoming_session_count} sessions
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-widest mb-1"
                        style={{ color: C.sage500 }}>
                        {cls.instructor.user.first_name} {cls.instructor.user.last_name}
                      </p>
                      <h3 className="font-bold text-sm leading-snug mb-3 line-clamp-2"
                        style={{ color: C.olive800 }}>
                        {cls.title}
                      </h3>
                      <div className="flex items-center justify-between mt-auto pt-3 border-t"
                        style={{ borderColor: C.borderL }}>
                        <span className="font-black text-sm" style={{ color: C.olive800 }}>
                          Rs. {parseFloat(cls.price).toLocaleString()}
                        </span>
                        <span className="text-[10px] font-bold px-3 py-1 rounded-full"
                          style={{ background: C.sage100, color: C.olive600 }}>
                          Book →
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </FadeUp>
            ))}
          </div>
        )}

        {/* View all classes button */}
        {displayClasses.length > 0 && (
          <FadeUp className="mt-12 text-center">
            <Link href="/classes">
              <motion.span
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-stretch overflow-hidden rounded-xl cursor-pointer"
                style={{ border: `2px solid ${C.olive800}` }}
              >
                <span className="px-6 py-3 text-xs font-bold uppercase tracking-widest"
                  style={{ color: C.olive800 }}>
                  View All Classes
                </span>
                <span className="flex items-center justify-center px-3"
                  style={{ background: C.olive800, color: C.offwhite }}>
                  <ArrowRight size={14} strokeWidth={2.5} />
                </span>
              </motion.span>
            </Link>
          </FadeUp>
        )}
      </div>
    </section>
  );
}

// ── Mock menu fallback (no longer used) ───────────────────────────────────────
// ── Mock menu fallback (no longer used) ───────────────────────────────────────
interface MenuMock { name:string; price:string; desc:string; emoji:string; }
const MENU_MOCK: MenuMock[] = [];

// ══════════════════════════════════════════════════════════════════════════════
// SPREAD SECTION — Next.js + Framer Motion scroll-driven
// ══════════════════════════════════════════════════════════════════════════════
function SpreadSection() {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // Raw scroll — no spring so it matches scroll speed exactly
  const p = scrollYProgress;

  // ── TOP-LEFT ──────────────────────────────────────────────────────────────
  const x1 = useTransform(p, [0, 0.5, 1], [0, -200, -340]);
  const y1 = useTransform(p, [0, 0.5, 1], [0, -140, -240]);
  const r1 = useTransform(p, [0, 0.5, 1], [-3, -5,   -8]);
  const s1 = useTransform(p, [0, 0.5, 1], [1,  0.9,  0.82]);

  // ── TOP-RIGHT ─────────────────────────────────────────────────────────────
  const x2 = useTransform(p, [0, 0.5, 1], [0,  200,  340]);
  const y2 = useTransform(p, [0, 0.5, 1], [0, -140, -240]);
  const r2 = useTransform(p, [0, 0.5, 1], [3,  6,    9]);
  const s2 = useTransform(p, [0, 0.5, 1], [1,  0.88, 0.80]);

  // ── BOTTOM-LEFT ───────────────────────────────────────────────────────────
  const x3 = useTransform(p, [0, 0.5, 1], [0, -200, -340]);
  const y3 = useTransform(p, [0, 0.5, 1], [0,  140,  240]);
  const r3 = useTransform(p, [0, 0.5, 1], [5,  8,    11]);
  const s3 = useTransform(p, [0, 0.5, 1], [1,  0.86, 0.78]);

  // ── BOTTOM-RIGHT ──────────────────────────────────────────────────────────
  const x4 = useTransform(p, [0, 0.5, 1], [0,  200,  340]);
  const y4 = useTransform(p, [0, 0.5, 1], [0,  140,  240]);
  const r4 = useTransform(p, [0, 0.5, 1], [-5, -8,  -11]);
  const s4 = useTransform(p, [0, 0.5, 1], [1,  0.84, 0.76]);

  // ── Centre text ───────────────────────────────────────────────────────────
  const textOp = useTransform(p, [0.6, 0.9], [0, 1]);
  const textY  = useTransform(p, [0.6, 0.9], [30, 0]);

  const photos = [
    { x:x1, y:y1, r:r1, s:s1, z:4, img:"/split/s1.jpg" },
    { x:x2, y:y2, r:r2, s:s2, z:3, img:"/split/s2.jpg" },
    { x:x3, y:y3, r:r3, s:s3, z:2, img:"/split/s3.jpg" },
    { x:x4, y:y4, r:r4, s:s4, z:1, img:"/split/s4.jpg" },
  ];

  return (
    <section
      ref={ref}
      style={{ height: "180vh", background: C.pageBg }}
    >
      {/* Sticky viewport — stays fixed while section scrolls */}
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">

        {/* ── 4 Photos ──────────────────────────────────────────── */}
        {photos.map((ph, i) => (
          <motion.div
            key={i}
            style={{
              x: ph.x,
              y: ph.y,
              rotate: ph.r,
              scale: ph.s,
              position: "absolute",
              zIndex: ph.z,
              willChange: "transform",
            }}
          >
            <div
              className="rounded-2xl overflow-hidden relative"
              style={{
                width:  "clamp(200px, 23vw, 330px)",
                height: "clamp(240px, 28vw, 400px)",
                border: "none",
                boxShadow: "0 12px 48px rgba(44,24,16,0.28), 0 2px 8px rgba(44,24,16,0.14)",
              }}
            >
              <Image
                src={ph.img}
                alt={`Bakery scene ${i + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, 25vw"
                quality={75}
                loading="lazy"
              />
            </div>
          </motion.div>
        ))}

        {/* ── Centre text — fades in at Frame 3 ─────────────────── */}
        <motion.div
          style={{
            opacity: textOp,
            y: textY,
            position: "relative",
            zIndex: 10,
          }}
          className="text-center px-6 max-w-md"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] mb-4"
            style={{ color: C.rose }}>
            About Us
          </p>
          <h2
            className="font-display font-black uppercase leading-[0.9] mb-5"
            style={{
              fontSize: "clamp(2rem,5.5vw,4rem)",
              color: C.olive800,
              letterSpacing: "-0.02em",
            }}
          >
            A little story<br />behind every bite
          </h2>
          <p className="text-sm leading-relaxed mb-7 max-w-xs mx-auto"
            style={{ color: C.muted }}>
            TenBaskets began with a simple love for good bread. Today it&apos;s
            a place for fresh bakes, familiar faces, and mornings worth
            slowing down for.
          </p>
          <Link href="/products">
            <motion.span
              whileHover={{ 
                scale: 1.02,
                boxShadow: "0 4px 16px rgba(44,24,16,0.15)"
              }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="inline-flex items-center px-7 py-3 text-sm font-semibold tracking-wide rounded-2xl cursor-pointer"
              style={{
                background: "rgba(253,246,236,0.95)",
                color: "#2C1810",
                fontFamily: "var(--font-body), system-ui, sans-serif",
                border: "2px solid #2C1810",
              }}
            >
              Shop Now
            </motion.span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacityRaw = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const heroOpacity = useSpring(heroOpacityRaw, { stiffness: 200, damping: 40, mass: 0.2 });
  const heroScaleRaw = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const heroScale = useSpring(heroScaleRaw, { stiffness: 180, damping: 35, mass: 0.2 });

  const [products, setProducts] = useState<Product[]>([]);
  const [classes,  setClasses]  = useState<BakingClassSummary[]>([]);
  const [specials, setSpecials] = useState<Product[]>([]);
  const [videoReady, setVideoReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    catalogService.getProducts({ ordering: "-created_at" }).then(r => {
      const all = r.results;
      setProducts(all.slice(0,3));
      // Pick 1-3 random products for Today's Specials
      const shuffled = [...all].sort(() => Math.random() - 0.5);
      setSpecials(shuffled.slice(0, Math.min(3, shuffled.length)));
    }).catch(()=>{});
    classesService.getClasses({ page:1 }).then(r => setClasses(r.results.slice(0,3))).catch(()=>{});
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = window.innerHeight;
      setIsScrolled(window.scrollY > heroHeight * 0.1);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    const hero = heroRef.current;
    if (!video || !hero) return;

    const playVideo = () => {
      if (!document.hidden) {
        video.play().catch(() => {});
      }
    };

    const pauseVideo = () => video.pause();
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseVideo();
      } else {
        playVideo();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting ? playVideo() : pauseVideo(),
      { threshold: 0.1 }
    );
    observer.observe(hero);

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      pauseVideo();
    };
  }, []);

  return (
    <div style={{ background: C.pageBg }}>
      {/* ══════════════════════════════════════════════════════════════
          STICKY NAVBAR - Transparent in hero, cream when scrolled
          ══════════════════════════════════════════════════════════════ */}
      <motion.nav
        initial={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          background: isScrolled ? "rgba(253,246,236,0.98)" : "transparent",
          backdropFilter: isScrolled ? "blur(12px)" : "none",
          borderBottom: isScrolled ? "1px solid rgba(196,154,74,0.3)" : "none",
          boxShadow: isScrolled ? "0 2px 12px rgba(44,24,16,0.08)" : "none",
        }}
      >
        <div className="flex items-center justify-between px-6 sm:px-8 lg:px-10 py-4">
          {/* Left: Logo */}
          <Link href="/" className="flex items-baseline gap-0 leading-none">
            <span style={{ 
              fontFamily:"var(--font-display), Georgia, serif", 
              fontSize:"20px", 
              fontWeight:600, 
              color: isScrolled ? "#2C1810" : "#FDF6EC", 
              letterSpacing:"-0.03em",
              transition: "color 0.5s ease"
            }}>Ten</span>
            <span style={{ 
              fontFamily:"var(--font-display), Georgia, serif", 
              fontSize:"20px", 
              fontWeight:400, 
              color: isScrolled ? "#2C1810" : "#FDF6EC", 
              letterSpacing:"0.01em",
              transition: "color 0.5s ease"
            }}>Baskets</span>
          </Link>

          {/* Right: Hours + Address + Join Button + Hamburger */}
          <div className="flex items-center gap-6 sm:gap-8">
            {/* Hours */}
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold leading-5 uppercase tracking-wide transition-colors duration-500" 
                style={{ color: isScrolled ? "#2C1810" : "#FDF6EC" }}>
                MON–FRI 7:00 AM – 8:00 PM<br />
                SAT–SUN 8:00 AM – 6:00 PM
              </p>
            </div>
            {/* Address */}
            <div className="hidden md:block text-right">
              <p className="text-xs font-semibold leading-5 transition-colors duration-500" 
                style={{ color: isScrolled ? "#2C1810" : "#FDF6EC" }}>
                Fhulbari-11, Pokhara<br />
                Gandaki Province, Nepal
              </p>
            </div>
            {/* Join TenBaskets button */}
            {!isAuthenticated && (
              <Link href="/login">
                <motion.span
                  whileHover={{ 
                    scale: 1.02,
                    boxShadow: isScrolled ? "0 4px 16px rgba(44,24,16,0.15)" : "0 4px 16px rgba(253,246,236,0.3)"
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="hidden sm:inline-flex items-center px-7 py-3 text-sm font-semibold tracking-wide rounded-2xl cursor-pointer"
                  style={{
                    background: "rgba(253,246,236,0.95)",
                    color: "#2C1810",
                    fontFamily: "var(--font-body), system-ui, sans-serif",
                    border: `2px solid ${isScrolled ? "#2C1810" : "rgba(253,246,236,0.9)"}`,
                    transition: "all 0.5s ease",
                  }}>
                  Join TenBaskets
                </motion.span>
              </Link>
            )}
            {/* Hamburger */}
            <button onClick={() => setMenuOpen(true)}
              className="flex flex-col gap-1.5 p-2 rounded"
              aria-label="Open menu">
              <span className="block w-7 h-0.5 rounded-full transition-colors duration-500" 
                style={{ background: isScrolled ? "#2C1810" : "#FDF6EC" }} />
              <span className="block w-7 h-0.5 rounded-full transition-colors duration-500" 
                style={{ background: isScrolled ? "#2C1810" : "#FDF6EC" }} />
              <span className="block w-5 h-0.5 rounded-full transition-colors duration-500" 
                style={{ background: isScrolled ? "#2C1810" : "#FDF6EC" }} />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* ══════════════════════════════════════════════════════════════
          HERO — reference layout
          ══════════════════════════════════════════════════════════════ */}
      <div ref={heroRef} className="relative overflow-hidden" style={{ height:"100svh", minHeight:"600px" }}>

        {/* ── CINEMATIC BACKGROUND ─────────────────────────────── */}
        <motion.div style={{ scale: heroScale, willChange:"transform" }}
          className="absolute inset-0 z-0 overflow-hidden">          <div className="absolute inset-0" style={{ background:"#120A05", zIndex:0 }} />
          {/* Orbs */}
          <div className="absolute rounded-full" style={{ width:700, height:600, right:"-80px", top:"-60px", zIndex:1,
            background:"radial-gradient(circle at 40% 40%, rgba(196,154,74,0.55) 0%, rgba(180,130,80,0.22) 40%, transparent 70%)",
            filter:"blur(60px)", animation:"orb-a 12s ease-in-out infinite" }} />
          <div className="absolute rounded-full" style={{ width:800, height:500, left:"10%", top:"20%", zIndex:1,
            background:"radial-gradient(ellipse at 50% 50%, rgba(196,132,106,0.3) 0%, rgba(160,100,70,0.12) 45%, transparent 70%)",
            filter:"blur(80px)", animation:"orb-b 16s ease-in-out infinite 1.5s" }} />
          <div className="absolute rounded-full" style={{ width:220, height:220, right:"12%", top:"8%", zIndex:1,
            background:"radial-gradient(circle at 50% 50%, rgba(220,180,100,0.65) 0%, rgba(196,154,74,0.28) 40%, transparent 70%)",
            filter:"blur(28px)", animation:"orb-a 7s ease-in-out infinite 0.8s" }} />
          {/* ── VIDEO — Native HTML5 smooth fade-in ──────────────── */}
          <div
            className="absolute inset-0 transition-opacity duration-[2400ms] ease-out"
            style={{ 
              zIndex: 5,
              opacity: videoReady ? 1 : 0,
              transform: 'translate3d(0, 0, 0)',
              willChange: 'opacity',
            }}
          >
            <video
              ref={heroVideoRef}
              autoPlay 
              muted 
              loop 
              playsInline 
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              webkit-playsinline="true"
              onCanPlay={() => setVideoReady(true)}
              onLoadedData={() => setVideoReady(true)}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ 
                transform: videoReady ? 'scale(1)' : 'scale(1.05)',
                transition: 'transform 3s cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <source src="/hero section/cookies.mp4" type="video/mp4" />
            </video>
          </div>
          {/* Very light scrim — keep photo visible like reference */}
          <div className="absolute inset-0 pointer-events-none" style={{ zIndex:9, background:"rgba(10,6,2,0.32)" }} />
          {/* Bottom fade for copy legibility */}
          <div className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none" style={{ zIndex:9,
            background:"linear-gradient(to top, rgba(10,6,2,0.70) 0%, rgba(10,6,2,0.25) 55%, transparent 100%)" }} />
          {/* Film grain */}
          <div className="absolute inset-0 opacity-[0.028] pointer-events-none" style={{ zIndex:10,
            backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize:"160px" }} />
        </motion.div>

        {/* Particles */}
        <div style={{ zIndex:16 }}><Particles /></div>

        {/* ── CONTENT — reference layout ───────────────────────── */}
        <motion.div style={{ opacity: heroOpacity, zIndex:20 }} className="absolute inset-0 flex flex-col">

          {/* ── CENTRE: massive headline ─────────────────────────── */}
          <div className="flex-1 flex items-center justify-center px-4 pt-20">
            <h1 className="font-display uppercase text-center leading-[0.9]"
              style={{ fontSize:"clamp(3rem,11.5vw,10rem)", color:"#F5ECD7", letterSpacing:"-0.02em",
                textShadow:"0 2px 24px rgba(10,6,2,0.18)" }}>
              <span className="block"><StaggerLine text="Good Food." delay={0.35} /></span>
              <span className="block"><StaggerLine text="Brighter Days." delay={0.72} /></span>
            </h1>
          </div>

          {/* ── BOTTOM BAR ──────────────────────────────────────── */}
          <div className="flex items-end justify-between px-6 sm:px-8 lg:px-10 pb-8 sm:pb-10 gap-4">
            {/* Bottom-left: description */}
            <motion.p initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:1.2 }}
              className="text-2xl sm:text-3xl lg:text-4xl leading-tight max-w-[350px] sm:max-w-lg font-light tracking-wide"
              style={{ color:"rgba(245,236,215,0.98)", fontFamily:"var(--font-display), Georgia, serif", textTransform:"uppercase", letterSpacing:"0.05em" }}>
              Life is Short.<br />Eat Cheesecake First.
            </motion.p>

            {/* Bottom-right: Primary CTA */}
            <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:1.35 }}
              className="flex items-end shrink-0">
              <Link href="/products">
                <motion.div
                  whileHover={{ 
                    scale: 1.02,
                    boxShadow: "0 4px 16px rgba(253,246,236,0.3)"
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="inline-flex items-center px-8 py-3 rounded-3xl cursor-pointer"
                  style={{
                    border: "2px solid rgba(253,246,236,0.9)",
                    background: "rgba(253,246,236,0.95)",
                  }}
                >
                  <span className="text-sm font-semibold tracking-wide" 
                    style={{ 
                      color: "#2C1810",
                      fontFamily: "var(--font-body), system-ui, sans-serif",
                    }}>
                    Order Now
                  </span>
                </motion.div>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          SPREAD PHOTOS — 4 images start stacked centre, spread to
          corners as user scrolls, reveal centre text
          ══════════════════════════════════════════════════════════════ */}
      <SpreadSection />

      {/* ══════════════════════════════════════════════════════════════
          FROM OUR MENU — 6 random products from API
          ══════════════════════════════════════════════════════════════ */}
      <MenuSection products={products} />

      {/* ══════════════════════════════════════════════════════════════
          BAKING CLASSES — 3 random classes from API
          ══════════════════════════════════════════════════════════════ */}
      <BakingClassesSection classes={classes} />

      {/* ══════════════════════════════════════════════════════════════
          IMAGE MARQUEE — 6 images flowing left continuously
          ══════════════════════════════════════════════════════════════ */}
      <ImageMarquee />

      {/* ══════════════════════════════════════════════════════════════
          CENTRED HEADLINE BREAK
          ══════════════════════════════════════════════════════════════ */}
      <section className="py-10 px-4 text-center" style={{ background: C.pageBg }}>
        <FadeUp>
          <p className="text-xs font-bold uppercase tracking-[0.28em] mb-5"
            style={{ color: C.rose }}>
            Order Online
          </p>
          <h2 className="font-display font-black uppercase leading-[0.92]"
            style={{
              fontSize: "clamp(2.8rem, 7vw, 5.5rem)",
              color: C.olive800,
              letterSpacing: "-0.02em",
            }}>
            Fresh from the oven.<br />
            Delivered to your door.
          </h2>
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          BENTO GRID — opening hours, location, photos
          ══════════════════════════════════════════════════════════════ */}
      <BentoGrid />

      {/* ══════════════════════════════════════════════════════════════
          CUSTOMER REVIEWS — testimonials section
          ══════════════════════════════════════════════════════════════ */}
      <ReviewsSection />

      {/* ══════════════════════════════════════════════════════════════
          FULLSCREEN MENU OVERLAY
          ══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            transition={{ duration:0.35, ease:"easeInOut" }}
            className="fixed inset-0 flex flex-col" style={{ background:"#F5ECD7", zIndex:100 }}>

            {/* Top bar */}
            <div className="flex items-center justify-between px-6 sm:px-10 pt-6 pb-4 shrink-0">
              <Link href="/" onClick={() => setMenuOpen(false)}>
                <div className="flex items-baseline gap-0">
                  <span style={{ fontFamily:"var(--font-display), Georgia, serif", fontSize:"17px", fontWeight:600, color:"#2C1810", letterSpacing:"-0.03em" }}>10</span>
                  <span style={{ fontFamily:"var(--font-display), Georgia, serif", fontSize:"17px", fontWeight:400, color:"#2C1810", letterSpacing:"0.01em" }}>Baskets</span>
                </div>
              </Link>
              <button onClick={() => setMenuOpen(false)} className="p-2 text-2xl leading-none"
                style={{ color:"#2C1810", fontFamily:"var(--font-display), Georgia, serif" }} aria-label="Close">✕</button>
            </div>

            {/* Centre: nav links + floating photos */}
            <div className="flex-1 relative flex items-center justify-center overflow-hidden">
              {/* Left photo */}
              <motion.div initial={{ opacity:0, rotate:-8, x:-40 }} animate={{ opacity:1, rotate:-6, x:0 }}
                transition={{ delay:0.2, duration:0.6, ease:[0.22,1,0.36,1] }}
                className="absolute left-6 sm:left-16 top-1/2 -translate-y-1/2 w-32 sm:w-44 h-40 sm:h-56 rounded-2xl overflow-hidden shadow-xl"
                style={{ transformOrigin:"bottom right" }}>
                <div className="w-full h-full flex items-center justify-center text-5xl"
                  style={{ background:"linear-gradient(135deg,#D4B896,#C4846A)" }}>🧁</div>
              </motion.div>

              {/* Right photo */}
              <motion.div initial={{ opacity:0, rotate:8, x:40 }} animate={{ opacity:1, rotate:5, x:0 }}
                transition={{ delay:0.25, duration:0.6, ease:[0.22,1,0.36,1] }}
                className="absolute right-6 sm:right-16 top-1/2 -translate-y-1/2 w-32 sm:w-44 h-40 sm:h-56 rounded-2xl overflow-hidden shadow-xl"
                style={{ transformOrigin:"bottom left" }}>
                <div className="w-full h-full flex items-center justify-center text-5xl"
                  style={{ background:"linear-gradient(135deg,#8C6420,#C49A4A)" }}>🍞</div>
              </motion.div>

              {/* Nav links */}
              <nav className="text-center relative z-10">
                {[
                  { href:"/",             label:"Home" },
                  { href:"/products",     label:"Shop" },
                  { href:"/classes",      label:"Classes" },
                  { href:"/instructors",  label:"Instructors" },
                  { href:"/#gallery",     label:"Gallery" },
                ].map(({ href, label }, i) => (
                  <motion.div key={href}
                    initial={{ opacity:0, y:28 }} animate={{ opacity:1, y:0 }}
                    transition={{ delay:0.1 + i*0.08, duration:0.5, ease:[0.22,1,0.36,1] }}>
                    <Link href={href} onClick={() => setMenuOpen(false)}>
                      <motion.span className="block font-display uppercase cursor-pointer"
                        style={{ fontSize:"clamp(2.4rem,7vw,5.5rem)", color:"#2C1810", lineHeight:1.08 }}
                        whileHover={{ color:"#C49A4A", x:8 }} transition={{ duration:0.14 }}>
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
                <p className="text-xs font-semibold leading-relaxed" style={{ color:"#2C1810" }}>
                  Fhulbari-11, Pokhara<br />Gandaki Province, Nepal
                </p>
              </div>
              <Link href="/products" onClick={() => setMenuOpen(false)}>
                <motion.div whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
                  className="inline-flex items-stretch overflow-hidden rounded-xl"
                  style={{ border:"2px solid #2C1810" }}>
                  <span className="px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ color:"#2C1810" }}>Order Now</span>
                  <span className="flex items-center justify-center px-3" style={{ background:"#2C1810", color:"#F5ECD7" }}>
                    <ArrowRight size={15} strokeWidth={2.5} />
                  </span>
                </motion.div>
              </Link>
              <div className="text-right">
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color:C.rose }}>Open Hours</p>
                <p className="text-xs font-semibold leading-relaxed" style={{ color:"#2C1810" }}>
                  MON–FRI &nbsp; 7:00 AM – 8:00 PM<br />SAT–SUN &nbsp; 8:00 AM – 6:00 PM
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
