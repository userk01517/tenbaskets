"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Footer from "@/components/Footer";
import BrandLogo from "@/components/BrandLogo";
import HeaderInfo from "@/components/HeaderInfo";

const revealEaseOut = (progress: number) => 1 - Math.pow(1 - progress, 3);

export default function AboutPage() {
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const valuesRef = useRef<HTMLElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [zoomTarget, setZoomTarget] = useState(1.5);
  const [videoStartOffset, setVideoStartOffset] = useState(0);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 30,
    mass: 0.65,
  });
  const { scrollYProgress: valuesScrollProgress } = useScroll({
    target: valuesRef,
    offset: ["start end", "end start"],
  });
  const smoothValuesProgress = useSpring(valuesScrollProgress, {
    stiffness: 800,
    damping: 45,
    mass: 0.08,
  });
  const videoScale = useTransform(smoothProgress, [0, 1], [0.68, zoomTarget]);
  const videoY = useTransform(smoothProgress, [0, 1], [videoStartOffset, 0]);
  const videoRadius = useTransform(smoothProgress, [0, 1], [24, 0]);
  const heroCopyOpacity = useTransform(smoothProgress, [0, 0.35], [1, 0]);
  const qualityOpacity = useTransform(smoothValuesProgress, [0.27, 0.38], [0, 1], { ease: revealEaseOut });
  const qualityY = useTransform(smoothValuesProgress, [0.27, 0.38], [44, 0], { ease: revealEaseOut });
  const qualityScale = useTransform(smoothValuesProgress, [0.27, 0.38], [0.97, 1], { ease: revealEaseOut });
  const artisanOpacity = useTransform(smoothValuesProgress, [0.41, 0.52], [0, 1], { ease: revealEaseOut });
  const artisanY = useTransform(smoothValuesProgress, [0.41, 0.52], [44, 0], { ease: revealEaseOut });
  const artisanScale = useTransform(smoothValuesProgress, [0.41, 0.52], [0.97, 1], { ease: revealEaseOut });
  const communityOpacity = useTransform(smoothValuesProgress, [0.55, 0.66], [0, 1], { ease: revealEaseOut });
  const communityY = useTransform(smoothValuesProgress, [0.55, 0.66], [44, 0], { ease: revealEaseOut });
  const communityScale = useTransform(smoothValuesProgress, [0.55, 0.66], [0.97, 1], { ease: revealEaseOut });

  const seekVideo = (progress: number) => {
    const video = heroVideoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;

    const time = Math.min(progress * video.duration, video.duration - 0.05);
    if (Math.abs(video.currentTime - time) > 0.03) {
      video.currentTime = time;
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const updateZoomTarget = () => {
      const cardWidth = Math.min(window.innerWidth * 0.78, 1000);
      const cardHeight = cardWidth * 9 / 16;
      const stageHeight = Math.max(window.innerHeight - 80, 1);
      setVideoStartOffset(
        Math.min(stageHeight * 0.32, Math.max(0, (window.innerWidth - 390) * 0.22)),
      );
      setZoomTarget(
        Math.max((window.innerWidth - 24) / cardWidth, (stageHeight - 24) / cardHeight) * 1.02,
      );
    };

    updateZoomTarget();
    window.addEventListener("resize", updateZoomTarget);
    return () => window.removeEventListener("resize", updateZoomTarget);
  }, []);

  useMotionValueEvent(smoothProgress, "change", seekVideo);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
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
      
      {/* Scroll-driven video hero */}
      <section
        ref={heroRef}
        className="relative"
        style={{ minHeight: "280vh", background: "#1A0710" }}
      >
        <div
          className="sticky top-[80px] flex items-center justify-center overflow-hidden"
          style={{ height: "calc(100svh - 80px)" }}
        >
          <motion.div
            className="pointer-events-none absolute inset-x-6 top-[8%] z-0 text-center"
            style={{ opacity: heroCopyOpacity }}
          >
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ color: "#D15A7B" }}>
              The TenBaskets Story
            </p>
            <h1
              className="font-display font-bold uppercase"
              style={{
                color: "#FFF6F8",
                fontSize: "clamp(1.7rem, 5vw, 4.5rem)",
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
              }}
            >
              A place with its own
              <br />
              little story
            </h1>
          </motion.div>

          <motion.div
            className="relative z-20 aspect-video w-[78vw] max-w-[1000px] overflow-hidden shadow-2xl"
            style={{ scale: videoScale, y: videoY, borderRadius: videoRadius }}
          >
            <video
              ref={heroVideoRef}
              className="h-full w-full object-cover"
              src="/about/about.mp4"
              muted
              playsInline
              preload="auto"
              aria-label="Fresh bread being prepared at TenBaskets"
              onLoadedMetadata={() => seekVideo(smoothProgress.get())}
            />
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 px-6 sm:px-8 lg:px-12" style={{ background: "#2D0C19" }}>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-8 text-center"
            style={{ color: "#FFF6F8", letterSpacing: "-0.02em" }}>
            Our Story
          </h2>
          
          <div className="space-y-6 text-lg leading-relaxed" style={{ color: "#FFF6F8" }}>
            <p>
              TenBaskets began with a simple belief: everyday shopping should feel easy, honest, and close to home. Born in the heart of Pokhara, what started as a small idea grew into a place where fresh local produce, trusted products, and friendly service come together. From your morning essentials to your weekend cravings, we&apos;re here to bring the best of Pokhara right to your door. Open the website, fill your basket, and let us take care of the rest.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section
        ref={valuesRef}
        className="relative py-20 px-6 sm:px-8 lg:px-12 md:min-h-[240vh]"
        style={{ background: "#1A0710" }}
      >
        <div className="max-w-6xl mx-auto md:sticky md:top-[80px] md:flex md:min-h-[calc(100svh-80px)] md:flex-col md:justify-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-16 text-center"
            style={{ color: "#FFF6F8", letterSpacing: "-0.02em" }}>
            What We Stand For
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Fresh and trusted */}
            <motion.div
              className="text-center p-8 rounded-2xl"
              style={{ background: "#2D0C19", opacity: qualityOpacity, y: qualityY, scale: qualityScale }}
            >
              <div className="relative -mx-8 -mt-8 mb-6 h-48 overflow-hidden rounded-t-2xl">
                <Image
                  src="/about/about1.jpg"
                  alt="A selection of freshly baked breads"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <h3 className="font-display text-2xl font-bold mb-3" style={{ color: "#FFF6F8" }}>
                Fresh &amp; Trusted
              </h3>
              <p className="leading-relaxed" style={{ color: "#C59BA8" }}>
                We handpick quality products from trusted local sellers, so every basket you receive is fresh, reliable, and worth smiling about.
              </p>
            </motion.div>

            {/* Proudly Pokhara */}
            <motion.div
              className="text-center p-8 rounded-2xl"
              style={{ background: "#2D0C19", opacity: artisanOpacity, y: artisanY, scale: artisanScale }}
            >
              <div className="relative -mx-8 -mt-8 mb-6 h-48 overflow-hidden rounded-t-2xl">
                <Image
                  src="/about/about2.jpg"
                  alt="Golden wheat growing in a local field"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <h3 className="font-display text-2xl font-bold mb-3" style={{ color: "#FFF6F8" }}>
                Proudly Pokhara
              </h3>
              <p className="leading-relaxed" style={{ color: "#C59BA8" }}>
                Rooted in the valley we call home, we support local farmers and small businesses and bring the best of Pokhara closer to you.
              </p>
            </motion.div>

            {/* Simple and convenient */}
            <motion.div
              className="text-center p-8 rounded-2xl"
              style={{ background: "#2D0C19", opacity: communityOpacity, y: communityY, scale: communityScale }}
            >
              <div className="relative -mx-8 -mt-8 mb-6 h-48 overflow-hidden rounded-t-2xl">
                <Image
                  src="/about/about3.jpg"
                  alt="Freshly baked pastries ready to enjoy"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <h3 className="font-display text-2xl font-bold mb-3" style={{ color: "#FFF6F8" }}>
                Simple &amp; Convenient
              </h3>
              <p className="leading-relaxed" style={{ color: "#C59BA8" }}>
                Shop in a few taps and relax. We&apos;ll bring your basket straight to your doorstep.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 sm:px-8 lg:px-12" style={{ background: "#12040A" }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display uppercase mb-6"
            style={{ 
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)", 
              color: "#FFF6F8", 
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
              fontWeight: 700
            }}>
            Visit Us Today
          </h2>
          
          <p className="text-lg leading-relaxed mb-8 max-w-2xl mx-auto" style={{ color: "#C59BA8" }}>
            Stop by our bakehouse in Fhulbari-11, Pokhara. We're open every day, ready to serve you fresh bakes and warm smiles.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/products">
              <button
                className="px-8 py-4 rounded-full text-sm font-bold uppercase tracking-widest transition-all hover:scale-105"
                style={{ 
                  background: "#2D0C19", 
                  color: "#FFF6F8",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.3)"
                }}
              >
                VIEW MENU
              </button>
            </Link>
            
            <Link href="/instructors">
              <button
                className="px-8 py-4 rounded-full text-sm font-bold uppercase tracking-widest transition-all hover:scale-105"
                style={{ 
                  background: "transparent", 
                  color: "#FFF6F8",
                  border: "2px solid #4B1A2F"
                }}
              >
                MEET OUR TEAM
              </button>
            </Link>
          </div>
        </div>
      </section>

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
