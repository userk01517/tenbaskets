"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import Footer from "@/components/Footer";
import BrandLogo from "@/components/BrandLogo";
import HeaderInfo from "@/components/HeaderInfo";
import Spinner from "@/components/ui/Spinner";
import InstructorModal from "@/components/instructors/InstructorModal";
import { mockInstructors } from "@/data/mockInstructors";
import { InstructorProfile } from "@/types/classes";

function InstructorCard({ instructor, onClick }: { instructor: InstructorProfile; onClick: (inst: InstructorProfile) => void }) {
  const [isHovered, setIsHovered] = useState(false);

  // Custom quotes for each instructor
  const quotes: { [key: string]: string } = {
    "Menaka": "will convince you to get cookies",
    "Uttara": "emotionally attached to cheese cakes",
    "Angela": "the reason your cake looks delicious",
    "Rejina": "always knows what's coming out of the oven",
    "Chadani": "lives behind the baking equipment"
  };

  const quote = quotes[instructor.user.first_name] || "";

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative overflow-hidden rounded-3xl flex-shrink-0"
      style={{ 
        width: "320px",
        height: "450px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)"
      }}
    >
      {/* Background Image */}
      <motion.div 
        className="absolute inset-0"
        animate={{ scale: isHovered ? 1.1 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        {instructor.user.avatar ? (
          <img
            src={instructor.user.avatar}
            alt={`${instructor.user.first_name} ${instructor.user.last_name}`}
            className="w-full h-full object-cover"
            draggable={false}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#B9653F] via-[#D28A66] to-[#761634] flex items-center justify-center">
            <span className="text-9xl text-white/90 font-bold">
              {instructor.user.first_name[0]}{instructor.user.last_name[0]}
            </span>
          </div>
        )}
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      </motion.div>

      {/* Content - Animated on Hover */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-full px-8">
          {/* Quote - Starts at Top, moves to Center (above name) on hover */}
          <motion.div
            initial={false}
            animate={{ 
              y: isHovered ? 0 : -150,
              opacity: isHovered ? 1 : 0.8
            }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="text-center mb-4"
          >
            <p className="font-display lowercase text-xl sm:text-2xl leading-snug"
              style={{ 
                color: "#F8E1E7",
                letterSpacing: "-0.01em",
                fontWeight: 500,
                textShadow: "0 2px 12px rgba(0,0,0,0.6)"
              }}>
              {quote}
            </p>
          </motion.div>

          {/* Name - Starts at Bottom, moves to Center (below quote) on hover */}
          <motion.div
            initial={false}
            animate={{ 
              y: isHovered ? 0 : 150,
              opacity: isHovered ? 1 : 0.8
            }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="text-center"
          >
            <h3 className="font-display lowercase text-4xl sm:text-5xl font-bold"
              style={{ 
                color: "#F8E1E7",
                letterSpacing: "-0.02em",
                textShadow: "0 2px 12px rgba(0,0,0,0.6)"
              }}>
              {instructor.user.first_name.toLowerCase()}
            </h3>
          </motion.div>
        </div>
      </div>

    </motion.div>
  );
}

function useScrollReveal(
  progress: MotionValue<number>,
  threshold: number,
  offset: { x: number; y: number; rotate: number }
) {
  const range = [threshold, threshold + 0.07];
  const reveal = useSpring(useTransform(progress, range, [0, 1]), {
    stiffness: 80,
    damping: 24,
    mass: 0.7,
  });

  return {
    opacity: reveal,
    x: useTransform(reveal, [0, 1], [offset.x, 0]),
    y: useTransform(reveal, [0, 1], [offset.y, 0]),
    scale: useTransform(reveal, [0, 1], [0.8, 1]),
    rotate: useTransform(reveal, [0, 1], [offset.rotate, 0]),
  };
}

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<InstructorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState<InstructorProfile | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const reviewsSectionRef = useRef<HTMLElementTagNameMap["section"]>(null);
  const { scrollYProgress: reviewScrollProgress } = useScroll({
    target: reviewsSectionRef,
    offset: ["start end", "end start"],
  });
  const reviewCard1Reveal = useScrollReveal(reviewScrollProgress, 0.2, { x: 70, y: -45, rotate: -4 });
  const reviewCard2Reveal = useScrollReveal(reviewScrollProgress, 0.31, { x: -70, y: 25, rotate: 3 });
  const reviewCard3Reveal = useScrollReveal(reviewScrollProgress, 0.42, { x: 70, y: 25, rotate: -3 });

  const handleInstructorClick = (instructor: InstructorProfile) => {
    // Do nothing - removed zoom functionality
  };

  const handleCloseZoom = () => {
    setZoomedImage(null);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setTimeout(() => setSelectedInstructor(null), 300);
  };

  // Auto-scroll effect
  useEffect(() => {
    if (loading || instructors.length === 0 || !scrollRef.current) return;
    
    const scroll = () => {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft += 3; // Increased to 3 for faster speed
        
        // Reset to beginning when reaching midpoint for seamless loop
        const maxScroll = scrollRef.current.scrollWidth / 2;
        if (scrollRef.current.scrollLeft >= maxScroll) {
          scrollRef.current.scrollLeft = 0;
        }
      }
    };
    
    const interval = setInterval(scroll, 20); // Reduced from 30 to 20 for smoother animation
    return () => clearInterval(interval);
  }, [instructors.length, loading]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Preload all critical images first
    const imagesToPreload = [
      '/instructors/hero.jpg',
      '/section/section1.jpg',
      '/section/section2.jpeg',
      ...mockInstructors.map(inst => inst.user.avatar).filter(Boolean)
    ];
    
    let loadedCount = 0;
    const totalImages = imagesToPreload.length;
    
    imagesToPreload.forEach(src => {
      const img = new window.Image();
      img.onload = () => {
        loadedCount++;
        if (loadedCount === totalImages) {
          // All images loaded
          setInstructors(mockInstructors);
          setLoading(false);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === totalImages) {
          setInstructors(mockInstructors);
          setLoading(false);
        }
      };
      img.src = src as string;
    });
    
    // Fallback timeout
    const timeout = setTimeout(() => {
      setInstructors(mockInstructors);
      setLoading(false);
    }, 3000);
    
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div style={{ background: "#1A0710", minHeight: "100vh" }}>
      {/* ══════════════════════════════════════════════════════════════
          STICKY NAVBAR
          ══════════════════════════════════════════════════════════════ */}
      <motion.div
        initial={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          background: "rgba(26,7,16,0.98)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(185,101,63,0.3)",
          boxShadow: mounted && isScrolled ? "0 2px 12px rgba(16,4,10,0.08)" : "0 1px 6px rgba(16,4,10,0.04)",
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

      {/* ══════════════════════════════════════════════════════════════
          CONTENT SECTIONS
          ══════════════════════════════════════════════════════════════ */}
      <div style={{ paddingTop: "80px" }}>
      
      {/* Hero Banner */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="py-16 px-6 sm:px-8 lg:px-12" 
        style={{ background: "#1A0710" }}
      >
        <div className="max-w-5xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="font-display uppercase mb-6"
            style={{ 
              fontSize: "clamp(2.5rem, 7vw, 5.5rem)", 
              color: "#FFF6F8", 
              letterSpacing: "-0.03em",
              lineHeight: "0.95",
              fontWeight: 700
            }}>
            Meet the hands<br />
            behind every <span style={{ color: "#D15A7B", fontStyle: "italic", fontWeight: 400 }}>happy</span> bite.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="text-base leading-relaxed max-w-2xl" 
            style={{ color: "#C59BA8" }}
          >
            Great bakes begin with good people. Get to know the bakers and friendly faces who make TenBaskets feel like your kind of place.
          </motion.p>
        </div>
      </motion.section>

      {/* Full Width Hero Image with Reviews */}
      <section
        ref={reviewsSectionRef}
        className="relative w-full h-screen overflow-hidden"
        style={{ background: "#12040A" }}
      >
        {/* Background Image */}
        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <Image
            src="/instructors/hero.jpg"
            alt="TenBaskets Team"
            fill
            sizes="100vw"
            quality={75}
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
        </motion.div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 2 }}
        >
          {/* Animated Review Cards - On top of image */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 py-6 xl:flex-row xl:gap-3 xl:py-0">
          {/* Review Card 1 */}
          <motion.div
            className="w-[min(86vw,340px)] xl:w-[min(31vw,480px)] bg-[#12040A]/90 rounded-lg p-5 sm:p-6 shadow-xl"
            style={{ ...reviewCard1Reveal, backdropFilter: "blur(8px)" }}
          >
            <div className="flex items-center gap-2 mb-1.5 rounded-full bg-[#FFF6F8]/15 px-1.5 py-1">
              <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                <Image src="/instructors/menaka pun.jpeg" alt="Sophia" fill sizes="48px" quality={75} className="object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-[13px] sm:text-[15px] md:text-[18px] tracking-wide" style={{ color: "#FFF6F8" }}>
                  sophia says...
                </h4>
              </div>
            </div>
            <p className="text-[14px] sm:text-[17px] md:text-[20px] leading-snug" style={{ color: "#FFF6F8" }}>
              &ldquo;That dark mocha fixed my afternoon. Rich, chocolatey, and not too sweet. The tiramisu was a must.&rdquo;
            </p>
          </motion.div>

          {/* Review Card 2 */}
          <motion.div
            className="w-[min(86vw,340px)] xl:w-[min(31vw,480px)] bg-[#12040A]/90 rounded-lg p-5 sm:p-6 shadow-xl"
            style={{ ...reviewCard2Reveal, backdropFilter: "blur(8px)" }}
          >
            <div className="flex items-center gap-2 mb-1.5 rounded-full bg-[#FFF6F8]/15 px-1.5 py-1">
              <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                <Image src="/instructors/uttara pun.jpg" alt="Maya" fill sizes="48px" quality={75} className="object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-[13px] sm:text-[15px] md:text-[18px] tracking-wide" style={{ color: "#FFF6F8" }}>
                  maya says...
                </h4>
              </div>
            </div>
            <p className="text-[14px] sm:text-[17px] md:text-[20px] leading-snug" style={{ color: "#FFF6F8" }}>
              &ldquo;Came for good coffee, left with a personality reset. The cocoa cappuccino and fresh pastries are so good.&rdquo;
            </p>
          </motion.div>

          {/* Review Card 3 */}
          <motion.div
            className="w-[min(86vw,340px)] xl:w-[min(31vw,480px)] bg-[#12040A]/90 rounded-lg p-5 sm:p-6 shadow-xl"
            style={{ ...reviewCard3Reveal, backdropFilter: "blur(8px)" }}
          >
              <div className="flex items-center gap-2 mb-1.5 rounded-full bg-[#FFF6F8]/15 px-1.5 py-1">
                <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                  <Image src="/instructors/angela pun.jpg" alt="Nina" fill sizes="48px" quality={75} className="object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-[13px] sm:text-[15px] md:text-[18px] tracking-wide" style={{ color: "#FFF6F8" }}>
                    nina says...
                  </h4>
                </div>
              </div>
              <p className="text-[14px] sm:text-[17px] md:text-[20px] leading-snug" style={{ color: "#FFF6F8" }}>
                &ldquo;The tiramisu is insane: creamy, coffee-forward, and not too sweet. Dessert with coffee is now a ritual.&rdquo;
              </p>
          </motion.div>
          </div>
        </div>
      </section>

      {/* Instructors Section with Dark Background */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: false, amount: 0.1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="py-20 px-6 sm:px-8 lg:px-12" 
        style={{ background: "#10040A" }}
      >
        <div className="max-w-6xl mx-auto">
          {/* Section Heading */}
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="font-display uppercase mb-16"
            style={{ 
              fontSize: "clamp(2rem, 5vw, 3.5rem)", 
              color: "#FFF6F8", 
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
              fontWeight: 700
            }}>
            A team with a taste<br />
            for <span style={{ color: "#D15A7B", fontStyle: "italic", fontWeight: 400 }}>good</span> things.
          </motion.h2>

          {/* Instructors Carousel */}
          {loading ? (
            <div className="flex justify-center items-center h-64"><Spinner /></div>
          ) : instructors.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">👨‍🍳</div>
              <h3 className="text-lg font-semibold text-[#FFF6F8] mb-2">No instructors yet</h3>
              <p className="text-[#C59BA8] text-sm">Check back soon — our instructor community is growing.</p>
            </div>
          ) : (
            <div 
              className="relative overflow-hidden"
              onWheel={(e) => {
                e.preventDefault();
                if (scrollRef.current) {
                  scrollRef.current.scrollLeft += e.deltaX || e.deltaY;
                }
              }}
            >
              {/* Scrolling Container - Auto-flowing with manual control */}
              <div 
                ref={scrollRef}
                className="carousel-container flex gap-6 overflow-x-auto"
                style={{ 
                  scrollBehavior: "auto", // Changed from smooth to auto for smoother continuous scroll
                  cursor: "grab",
                  scrollbarWidth: "none",
                  msOverflowStyle: "none"
                }}
                onMouseDown={(e) => {
                  const container = e.currentTarget;
                  const startX = e.pageX;
                  let previousX = startX;
                  let hasDragged = false;
                  
                  const handleMouseMove = (e: MouseEvent) => {
                    const deltaX = e.pageX - previousX;
                    if (!hasDragged && Math.abs(e.pageX - startX) < 5) {
                      previousX = e.pageX;
                      return;
                    }
                    if (!hasDragged) {
                      hasDragged = true;
                      container.style.cursor = "grabbing";
                    }
                    previousX = e.pageX;
                    container.scrollLeft -= deltaX * 2;
                  };
                  
                  const handleMouseUp = () => {
                    container.style.cursor = "grab";
                    document.removeEventListener('mousemove', handleMouseMove);
                    document.removeEventListener('mouseup', handleMouseUp);
                  };
                  
                  document.addEventListener('mousemove', handleMouseMove);
                  document.addEventListener('mouseup', handleMouseUp);
                }}
              >
                {/* Multiple repetitions for seamless infinite loop */}
                {[...instructors, ...instructors, ...instructors, ...instructors, ...instructors, ...instructors, ...instructors, ...instructors, ...instructors, ...instructors].map((inst, index) => (
                  <div key={`${inst.id}-${index}`}>
                    <InstructorCard instructor={inst} onClick={handleInstructorClick} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.section>

      {/* Image Zoom Modal - REMOVED */}

      {/* Instructor Modal */}
      <InstructorModal
        instructor={selectedInstructor}
        isOpen={modalOpen}
        onClose={handleCloseModal}
      />

      {/* CTA Section - Dark Background */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="py-24 px-6 sm:px-8 lg:px-12" 
        style={{ background: "#2D0C19" }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="font-display uppercase mb-6"
            style={{ 
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)", 
              color: "#FFF6F8", 
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
              fontWeight: 700
            }}>
            GOOD PEOPLE MAKE GOOD<br />
            THINGS <span style={{ fontStyle: "italic", fontWeight: 400, color: "#D15A7B" }}>better</span>.
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg leading-relaxed mb-8 max-w-2xl mx-auto" 
            style={{ color: "#C59BA8" }}
          >
            From our oven to your table. Fresh bread, sweet treats, and moments worth savoring.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          >
            <Link href="/products">
              <button
                className="px-8 py-4 rounded-full text-sm font-bold uppercase tracking-widest transition-all hover:scale-105 hover:shadow-2xl"
                style={{ 
                  background: "#12040A", 
                  color: "#FFF6F8",
                  boxShadow: "0 4px 20px rgba(16,4,10,0.2)"
                }}
              >
                ORDER NOW
              </button>
            </Link>
          </motion.div>
        </div>
      </motion.section>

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

      </div>

      <Footer />
    </div>
  );
}
