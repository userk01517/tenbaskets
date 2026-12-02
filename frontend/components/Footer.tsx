"use client";

import Link from "next/link";

const F = {
  bg:      "#1A0F08",   // rich espresso
  border:  "#2C1810",
  cream:   "#F5ECD7",
  muted:   "#A8907A",
  rose:    "#C4846A",
  gold:    "#D4A574",
  accent:  "#C49A4A",
};

export default function Footer() {
  return (
    <footer style={{ background: F.bg, color: F.cream }}>

      {/* ── Top section: Brand + Navigation ───────────────────────── */}
      <div className="border-b" style={{ borderColor: F.border }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            
            {/* Brand Column */}
            <div className="lg:col-span-1">
              <Link href="/" className="inline-block mb-6">
                <div className="flex items-baseline gap-0 leading-none">
                  <span style={{ fontFamily:"var(--font-display), Georgia, serif", fontSize:"24px", fontWeight:600, color:F.gold, letterSpacing:"-0.02em" }}>ten</span>
                  <span style={{ fontFamily:"var(--font-display), Georgia, serif", fontSize:"24px", fontWeight:600, color:F.cream, letterSpacing:"0.01em" }}>baskets</span>
                </div>
              </Link>
              <p className="text-sm leading-relaxed mb-6" style={{ color: F.muted }}>
                Where tradition meets taste. Bringing you the finest handcrafted breads and pastries since day one.
              </p>
              {/* Social Icons */}
              <div className="flex items-center gap-3">
                {[
                  { label: "Instagram", icon: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" },
                  { label: "Facebook", icon: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" },
                ].map(({ label, icon }) => (
                  <a key={label} href="#" aria-label={label}
                    className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
                    style={{ border: `1px solid ${F.border}`, color: F.muted }}
                    onMouseEnter={e => { 
                      (e.currentTarget as HTMLElement).style.borderColor = F.gold;
                      (e.currentTarget as HTMLElement).style.color = F.gold;
                    }}
                    onMouseLeave={e => { 
                      (e.currentTarget as HTMLElement).style.borderColor = F.border;
                      (e.currentTarget as HTMLElement).style.color = F.muted;
                    }}>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d={icon} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Shop Column */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.22em] mb-5" style={{ color: F.gold }}>
                Shop
              </h3>
              <ul className="space-y-3">
                {[
                  { label: "Fresh Breads", href: "/products?category=breads" },
                  { label: "Pastries", href: "/products?category=pastries" },
                  { label: "Cakes", href: "/products?category=cakes" },
                  { label: "Special Orders", href: "/products" },
                ].map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href}
                      className="text-sm transition-colors inline-block"
                      style={{ color: F.muted }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = F.cream; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = F.muted; }}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Learn Column */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.22em] mb-5" style={{ color: F.gold }}>
                Learn
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/classes"
                    className="text-sm transition-colors inline-block"
                    style={{ color: F.muted }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = F.cream; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = F.muted; }}>
                    Baking Classes
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Column */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.22em] mb-5" style={{ color: F.gold }}>
                Visit Us
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: F.muted }}>Location</p>
                  <a href="https://maps.app.goo.gl/NGyRLZHcS1GqtW936"
                    target="_blank" rel="noopener noreferrer"
                    className="text-sm transition-colors block"
                    style={{ color: F.cream }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = F.gold; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = F.cream; }}>
                    Fhulbari-11, Pokhara<br />
                    Gandaki Province, Nepal
                  </a>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: F.muted }}>Hours</p>
                  <p className="text-sm" style={{ color: F.cream }}>
                    Mon–Fri: 7:00 AM – 8:00 PM<br />
                    Sat–Sun: 8:00 AM – 6:00 PM
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Bottom: Copyright + Links ─────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs" style={{ color: F.muted }}>
            © 2026 tenbaskets. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {[
              { label: "Privacy Policy", href: "/privacy" },
              { label: "Terms of Service", href: "/terms" },
            ].map(({ label, href }) => (
              <Link key={label} href={href}
                className="text-xs transition-colors"
                style={{ color: F.muted }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = F.cream; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = F.muted; }}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
