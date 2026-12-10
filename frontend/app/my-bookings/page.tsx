"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { classesService } from "@/services/classesService";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { Booking, BookingStatus } from "@/types/classes";
import toast from "react-hot-toast";
import axios from "axios";

const STATUS_BADGE: Record<BookingStatus, "green" | "red" | "stone"> = {
  CONFIRMED: "green",
  CANCELLED: "red",
  COMPLETED: "stone",
};

export default function MyBookingsPage() {
  const { isLoading: authLoading } = useRequireAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    if (authLoading) return;
    classesService.getMyBookings()
      .then(setBookings)
      .finally(() => setLoading(false));
  }, [authLoading]);

  const handleCancel = async (booking: Booking) => {
    if (!confirm(`Cancel your booking for "${booking.class_title}"?`)) return;
    setCancellingId(booking.id);
    try {
      const updated = await classesService.cancelBooking(booking.id);
      setBookings((prev) => prev.map((b) => b.id === booking.id ? updated : b));
      toast.success("Booking cancelled. The seat has been released.");
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || "Could not cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  if (authLoading || loading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  return (
    <>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-[#FFF6F8] mb-6">My Bookings</h1>

        {bookings.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📚</div>
            <h2 className="text-lg font-semibold text-[#F1C0CC] mb-2">No bookings yet</h2>
            <p className="text-[#C59BA8] text-sm mb-6">Browse our baking classes and book your first session.</p>
            <Link href="/classes" className="px-6 py-2.5 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-semibold rounded-xl text-sm transition-colors">
              Browse Classes
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const sessionDate = new Date(booking.session.date + "T" + booking.session.start_time);
              return (
                <div key={booking.id} className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <Link href={`/classes/${booking.class_slug}`} className="font-bold text-[#FFF6F8] hover:text-[#F1C0CC] transition-colors">
                        {booking.class_title}
                      </Link>
                      <p className="text-sm text-[#C59BA8] mt-0.5">
                        {sessionDate.toLocaleDateString("en-NP", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                        {" at "}{booking.session.start_time.slice(0, 5)}
                      </p>
                      {booking.session.venue && (
                        <p className="text-xs text-[#C59BA8] mt-0.5">📍 {booking.session.venue}</p>
                      )}
                    </div>
                    <Badge label={booking.status} variant={STATUS_BADGE[booking.status]} />
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Certificate download */}
                    {booking.status === "COMPLETED" && booking.certificate && (
                      <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-lg">
                        <span>🏆</span>
                        <span className="font-medium">Certificate Issued</span>
                        <span className="text-xs text-green-600 font-mono">
                          {booking.certificate.certificate_id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                    )}

                    {/* Cancel button */}
                    {booking.status === "CONFIRMED" && (
                      <button
                        onClick={() => handleCancel(booking)}
                        disabled={cancellingId === booking.id}
                        className="text-sm text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                      >
                        {cancellingId === booking.id ? "Cancelling…" : "Cancel Booking"}
                      </button>
                    )}

                    <p className="text-xs text-[#C59BA8] ml-auto">
                      Booked {new Date(booking.created_at).toLocaleDateString("en-NP")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
