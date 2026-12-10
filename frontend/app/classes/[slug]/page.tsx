"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import ProductCard from "@/components/catalog/ProductCard";
import { classesService } from "@/services/classesService";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import api from "@/lib/api";
import {
  BakingClass,
  ClassSession,
  CLASS_LEVEL_LABELS,
  CLASS_LEVEL_COLORS,
  CLASS_MODE_LABELS,
} from "@/types/classes";
import toast from "react-hot-toast";
import axios from "axios";

function SessionCard({
  session,
  isBooked,
  onBook,
  booking,
}: {
  session: ClassSession;
  isBooked: boolean;
  onBook: (id: number) => void;
  booking: boolean;
}) {
  const date = new Date(session.date + "T" + session.start_time);
  return (
    <div className={`rounded-xl border p-4 flex items-center justify-between gap-4 ${isBooked ? "border-green-300 bg-green-50" : "border-[#64263E] bg-[#2D0C19]"}`}>
      <div>
        <p className="font-semibold text-[#FFF6F8] text-sm">
          {date.toLocaleDateString("en-NP", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
        <p className="text-xs text-[#C59BA8] mt-0.5">
          {session.start_time.slice(0, 5)} · {session.seats_left} seat{session.seats_left !== 1 ? "s" : ""} left
          {session.venue && ` · ${session.venue}`}
          {session.meeting_link && " · Online"}
        </p>
      </div>
      <div className="shrink-0">
        {isBooked ? (
          <span className="text-xs font-semibold text-green-700 bg-green-100 px-3 py-1.5 rounded-full">
            ✓ Booked
          </span>
        ) : session.is_full ? (
          <span className="text-xs font-semibold text-[#C59BA8] bg-[#3A1120] px-3 py-1.5 rounded-full">
            Full
          </span>
        ) : (
          <button
            onClick={() => onBook(session.id)}
            disabled={booking}
            className="px-4 py-1.5 text-sm font-semibold bg-[#12040A] hover:bg-[#10040A] disabled:bg-[#4B1A2F] text-[#FFF6F8] rounded-lg transition-colors"
          >
            {booking ? "…" : "Book"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function ClassDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated, user } = useAuth();
  const { addItem, refresh } = useCart();
  const router = useRouter();

  const [cls, setCls] = useState<BakingClass | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [addingMaterials, setAddingMaterials] = useState(false);

  useEffect(() => {
    if (!slug) return;
    classesService.getClass(slug)
      .then(setCls)
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          router.replace("/classes");
        }
      })
      .finally(() => setLoading(false));
  }, [slug, router]);

  const handleBook = async (sessionId: number) => {
    if (!isAuthenticated) { toast.error("Please log in to book a class."); return; }
    setBookingId(sessionId);
    try {
      const booking = await classesService.bookSession(sessionId);
      // Optimistically mark session as booked in state
      setCls((prev) => prev ? {
        ...prev,
        user_booked_sessions: [...prev.user_booked_sessions, sessionId],
        upcoming_sessions: prev.upcoming_sessions.map((s) =>
          s.id === sessionId ? { ...s, seats_booked: s.seats_booked + 1, seats_left: s.seats_left - 1 } : s
        ),
      } : prev);
      toast.success("Session booked! Check My Bookings for details.");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const msg = err.response?.data?.message || "Booking failed.";
        if (status === 409) toast.error("This session is fully booked.");
        else toast.error(msg);
      }
    } finally {
      setBookingId(null);
    }
  };

  const handleAddAllMaterials = async () => {
    if (!isAuthenticated) { toast.error("Please log in to add materials to cart."); return; }
    if (!cls?.required_materials.length) { toast("No required materials for this class."); return; }
    setAddingMaterials(true);
    try {
      // Use the dedicated atomic backend endpoint (Phase 5 core feature)
      const res = await api.post(`/classes/${cls.slug}/add-materials-to-cart/`);
      const data = res.data;
      // Refresh cart count
      await refresh();
      const added = data.items_added + data.already_in_cart;
      toast.success(
        `${data.items_added} material${data.items_added !== 1 ? "s" : ""} added to cart${data.already_in_cart > 0 ? `, ${data.already_in_cart} quantity updated` : ""}! 🛒`
      );
    } catch {
      toast.error("Could not add all materials. Please try again.");
    } finally {
      setAddingMaterials(false);
    }
  };

  if (loading) return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  if (!cls) return null;

  const hasMaterials = cls.required_materials.length > 0;

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#C59BA8] mb-6 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#F1C0CC]">Home</Link>
          <span>/</span>
          <Link href="/classes" className="hover:text-[#F1C0CC]">Classes</Link>
          <span>/</span>
          <span className="text-[#F1C0CC] font-medium truncate">{cls.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hero */}
            <div>
              <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden bg-[#1A0710] mb-6">
                {cls.cover_image ? (
                  <Image src={cls.cover_image} alt={cls.title} fill className="object-cover" priority sizes="(max-width: 1024px) 100vw, 66vw" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl">🎓</div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CLASS_LEVEL_COLORS[cls.level]}`}>
                  {CLASS_LEVEL_LABELS[cls.level]}
                </span>
                <Badge label={CLASS_MODE_LABELS[cls.mode]} variant="stone" />
                <Badge label={`${cls.duration_minutes} min`} variant="stone" />
              </div>

              <h1 className="text-3xl font-bold text-[#FFF6F8] mb-3">{cls.title}</h1>

              {/* Instructor */}
              <Link href={`/instructors`} className="flex items-center gap-3 mb-4 group">
                <div className="w-10 h-10 rounded-full bg-[#12040A] text-[#FFF6F8] flex items-center justify-center font-bold text-sm">
                  {cls.instructor.user.first_name[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#FFF6F8] group-hover:text-[#F1C0CC]">
                    {cls.instructor.user.first_name} {cls.instructor.user.last_name}
                  </p>
                  <p className="text-xs text-[#C59BA8]">
                    {cls.instructor.specialization} · {cls.instructor.years_experience} yrs exp
                    {cls.instructor.is_verified && " · ✓ Verified"}
                  </p>
                </div>
              </Link>

              {cls.description && (
                <p className="text-[#FFF6F8] leading-relaxed">{cls.description}</p>
              )}
            </div>

            {/* Required materials */}
            {hasMaterials && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#FFF6F8]">Required Materials</h2>
                  {/* ★ THE CORE TENBASKETS FEATURE ★ */}
                  <button
                    onClick={handleAddAllMaterials}
                    disabled={addingMaterials}
                    className="flex items-center gap-2 px-4 py-2 bg-[#12040A] hover:bg-[#10040A] disabled:bg-[#4B1A2F] text-[#FFF6F8] text-sm font-semibold rounded-xl transition-colors"
                  >
                    {addingMaterials ? (
                      <><Spinner className="h-4 w-4" /> Adding…</>
                    ) : (
                      <><span>🛒</span> Add All to Cart</>
                    )}
                  </button>
                </div>
                <p className="text-sm text-[#C59BA8] mb-4">
                  These products are recommended for this class. Add them all to your cart with one click.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {cls.required_materials.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Price card */}
            <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6 sticky top-20">
              <p className="text-3xl font-bold text-[#FFF6F8] mb-1">
                Rs. {parseFloat(cls.price).toLocaleString()}
              </p>
              <p className="text-sm text-[#C59BA8] mb-5">per person</p>

              {/* Upcoming sessions */}
              <h3 className="font-bold text-[#FFF6F8] mb-3 text-sm">Upcoming Sessions</h3>
              {cls.upcoming_sessions.length === 0 ? (
                <p className="text-sm text-[#C59BA8] py-3 text-center">No upcoming sessions.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {cls.upcoming_sessions.map((session) => (
                    <SessionCard
                      key={session.id}
                      session={session}
                      isBooked={cls.user_booked_sessions.includes(session.id)}
                      onBook={handleBook}
                      booking={bookingId === session.id}
                    />
                  ))}
                </div>
              )}

              {isAuthenticated && (
                <Link href="/my-bookings" className="block text-center text-sm text-[#F1C0CC] hover:text-[#FFF6F8] mt-4 font-medium">
                  View my bookings →
                </Link>
              )}
              {!isAuthenticated && (
                <Link href="/login" className="block text-center text-sm text-[#C59BA8] hover:text-[#F1C0CC] mt-4">
                  Log in to book
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
