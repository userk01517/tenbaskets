"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import BrandLogo from "@/components/BrandLogo";
import toast from "react-hot-toast";
import {
  ShoppingBag, ChevronDown, Menu, X, User, Package,
  BookOpen, Heart, LogOut, Settings, LayoutDashboard,
} from "lucide-react";

const N = {
  bg:     "#12040A",
  border: "#4B1A2F",
  link:   "#EAD9DF",
  hover:  "#FFF6F8",
  active: "#D15A7B",
  muted:  "#C59BA8",
  gold:   "#B9653F",
  cream:  "#FFF6F8",
  rose:   "#D15A7B",
  drop:   "#10040A",
};

export default function Navbar({ overlay = false }: { overlay?: boolean }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => { await logout(); toast.success("Logged out."); };

  const navLinks = [
    { href: "/",            label: "Home" },
    { href: "/products",    label: "Menu" },
    { href: "/classes",     label: "Classes" },
    { href: "/instructors", label: "Instructors" },
    { href: "/about",       label: "About" },
  ];

  const isActive = (href: string) => {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  };

  return (
    <nav
      className={`${overlay ? "absolute inset-x-0 top-0" : "sticky top-0"} z-50`}
      style={{
        background: overlay ? "transparent" : N.bg,
        borderBottom: overlay ? "none" : `1px solid ${N.border}`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-4">

          {/* ── Logo ─────────────────────────────────────────────── */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <BrandLogo />
          </Link>

          {/* ── Desktop nav ───────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}
                className="px-4 py-1.5 text-xs font-semibold tracking-wide rounded-lg transition-colors"
                style={isActive(link.href)
                  ? { color: N.gold, background: "rgba(185,101,63,0.12)" }
                  : { color: overlay ? N.cream : N.link }}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* ── Right ─────────────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {overlay && (
              <div className="hidden xl:flex items-center gap-6 mr-2 text-[10px] font-semibold leading-tight" style={{ color: N.cream }}>
                <div>
                  <p>DAILY · 7:00 AM – 8:00 PM</p>
                  <p className="opacity-75">FRESH FROM THE OVEN</p>
                </div>
                <div>
                  <p>POKHARA, NEPAL</p>
                  <p className="opacity-75">VISIT OUR BAKEHOUSE</p>
                </div>
              </div>
            )}
            {isAuthenticated ? (
              <>
                {/* Cart */}
                <Link href="/cart" className="relative p-2 rounded-lg transition-colors" style={{ color: N.link }} aria-label="Cart">
                  <span className="text-xs font-semibold">Cart</span>
                  {itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-[9px] font-bold rounded-full flex items-center justify-center"
                      style={{ background: N.gold, color: N.cream }}>
                      {itemCount > 9 ? "9+" : itemCount}
                    </span>
                  )}
                </Link>

                {/* User dropdown */}
                <div className="relative group">
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ color: N.link }}>
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold uppercase"
                      style={{ background: N.gold, color: N.cream }}>
                      {user?.first_name?.[0] ?? user?.email?.[0] ?? "U"}
                    </span>
                    <span className="max-w-[90px] truncate">{user?.first_name || "Account"}</span>
                    <ChevronDown size={12} strokeWidth={2} />
                  </button>

                  <div className="absolute right-0 mt-1 w-52 rounded-xl shadow-2xl py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50"
                    style={{ background: N.drop, border: `1px solid ${N.border}` }}>
                    <div className="px-3 py-2.5 border-b" style={{ borderColor: N.border }}>
                      <p className="text-[9px] uppercase tracking-widest mb-0.5" style={{ color: N.muted }}>Signed in as</p>
                      <p className="text-xs font-semibold truncate" style={{ color: N.cream }}>{user?.email}</p>
                      <span className="inline-block mt-1 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide"
                        style={{ background: "rgba(209,90,123,0.2)", color: N.rose }}>{user?.role}</span>
                    </div>
                    {[
                      { href:"/profile",     label:"Profile",     Icon: User },
                      { href:"/orders",      label:"My Orders",   Icon: Package },
                      { href:"/my-bookings", label:"My Bookings", Icon: BookOpen },
                      { href:"/wishlist",    label:"Wishlist",    Icon: Heart },
                    ].map(({ href, label, Icon }) => (
                      <Link key={href} href={href}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs transition-colors"
                        style={{ color: N.link }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = N.hover; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = N.link; (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                        <Icon size={13} strokeWidth={1.5} />
                        {label}
                      </Link>
                    ))}
                    {user?.role === "INSTRUCTOR" && (
                      <Link href="/instructor/dashboard"
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold"
                        style={{ color: N.gold }}>
                        <LayoutDashboard size={13} strokeWidth={1.5} />
                        Instructor Dashboard
                      </Link>
                    )}
                    {user?.role === "ADMIN" && (
                      <Link href="/admin"
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold"
                        style={{ color: N.gold }}>
                        <Settings size={13} strokeWidth={1.5} />
                        Admin Dashboard
                      </Link>
                    )}
                    <div className="border-t mt-1" style={{ borderColor: N.border }}>
                      <button onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full px-3 py-2 text-xs transition-colors"
                        style={{ color: N.rose }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(209,90,123,0.1)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                        <LogOut size={13} strokeWidth={1.5} />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/login"
                  className="text-xs font-semibold transition-colors px-3 py-1.5"
                  style={{ color: N.link }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = N.cream; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = N.link; }}>
                  Log in
                </Link>
                <Link href="/register">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all"
                    style={{ background: N.gold, color: N.cream }}>
                    Join TenBaskets
                  </span>
                </Link>
              </>
            )}
          </div>

          {/* ── Mobile controls ───────────────────────────────────── */}
          <div className="md:hidden flex items-center gap-2">
            <button className="p-2 rounded" style={{ color: N.link }}
              onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
              {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        {/* ── Mobile menu ───────────────────────────────────────────── */}
        {menuOpen && (
          <div className="md:hidden py-3 space-y-0.5 border-t" style={{ borderColor: N.border }}>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 text-xs font-semibold rounded transition-colors"
                style={isActive(link.href)
                  ? { color: N.gold }
                  : { color: N.link }}>
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t space-y-0.5" style={{ borderColor: N.border }}>
              {isAuthenticated ? (
                <>
                  <Link href="/cart" onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 text-xs" style={{ color: N.link }}>
                    <span>Cart</span>
                    {itemCount > 0 && <span className="w-5 h-5 text-[9px] font-bold rounded-full flex items-center justify-center" style={{ background: N.gold, color: N.cream }}>{itemCount}</span>}
                  </Link>
                  {[
                    { href:"/profile",     label:"Profile",     Icon: User },
                    { href:"/orders",      label:"My Orders",   Icon: Package },
                    { href:"/my-bookings", label:"My Bookings", Icon: BookOpen },
                  ].map(({ href, label, Icon }) => (
                    <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs" style={{ color: N.link }}>
                      <Icon size={13} strokeWidth={1.5} />{label}
                    </Link>
                  ))}
                  <button onClick={() => { setMenuOpen(false); handleLogout(); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs" style={{ color: N.rose }}>
                    <LogOut size={13} strokeWidth={1.5} />Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 text-xs" style={{ color: N.link }}>
                    Log in
                  </Link>
                  <Link href="/register" onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 text-xs font-bold" style={{ color: N.rose }}>
                    Join TenBaskets
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
