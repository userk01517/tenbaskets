"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { classesService } from "@/services/classesService";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { BakingClass, InstructorBooking, BookingStatus } from "@/types/classes";
import toast from "react-hot-toast";
import axios from "axios";

const BOOKING_BADGE: Record<BookingStatus, "green" | "red" | "stone"> = {
  CONFIRMED: "green",
  CANCELLED: "red",
  COMPLETED: "stone",
};

export default function InstructorDashboardPage() {
  const { isLoading: authLoading } = useRequireAuth("INSTRUCTOR");
  const [classes, setClasses] = useState<BakingClass[]>([]);
  const [bookings, setBookings] = useState<InstructorBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"classes" | "bookings">("classes");

  useEffect(() => {
    if (authLoading) return;
    Promise.all([
      classesService.getInstructorClasses(),
      classesService.getInstructorBookings(),
    ])
      .then(([cls, bkgs]) => { setClasses(cls); setBookings(bkgs); })
      .finally(() => setLoading(false));
  }, [authLoading]);

  const handleComplete = async (booking: InstructorBooking) => {
    if (!confirm(`Mark booking for "${booking.user_name}" as completed and issue certificate?`)) return;
    setCompletingId(booking.id);
    try {
      const updated = await classesService.completeBooking(booking.id);
      setBookings((prev) => prev.map((b) => b.id === booking.id ? updated : b));
      toast.success("Booking completed. Certificate issued automatically.");
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || "Could not complete booking.");
    } finally {
      setCompletingId(null);
    }
  };

  if (authLoading || loading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED");
  const totalSessions = classes.reduce((sum, c) => sum + c.upcoming_sessions.length, 0);

  return (
    <>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#2C1810]">Instructor Dashboard</h1>
            <p className="text-[#8B6F5E] text-sm mt-0.5">Manage your classes and bookings</p>
          </div>
          <Link
            href="/instructor/classes/new"
            className="px-4 py-2 bg-[#2C1810] hover:bg-[#1A0F08] text-[#FDF6EC] text-sm font-semibold rounded-xl transition-colors"
          >
            + New Class
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "My Classes", value: classes.length, icon: "🎓" },
            { label: "Upcoming Sessions", value: totalSessions, icon: "📅" },
            { label: "Active Bookings", value: confirmedBookings.length, icon: "✅" },
            { label: "Total Bookings", value: bookings.length, icon: "📋" },
          ].map((stat) => (
            <div key={stat.label} className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-4 text-center">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-bold text-[#2C1810]">{stat.value}</div>
              <div className="text-xs text-[#8B6F5E] mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-[#EDD9BA] p-1 rounded-xl mb-6 w-fit">
          {(["classes", "bookings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors capitalize ${
                activeTab === tab ? "bg-[#FDF6EC] text-[#2C1810] shadow-sm" : "text-[#8B6F5E] hover:text-[#1A0F08]"
              }`}
            >
              {tab} {tab === "classes" ? `(${classes.length})` : `(${bookings.length})`}
            </button>
          ))}
        </div>

        {/* Classes tab */}
        {activeTab === "classes" && (
          <div className="space-y-3">
            {classes.length === 0 ? (
              <div className="text-center py-12 bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA]">
                <div className="text-4xl mb-3">🎓</div>
                <p className="text-[#8B6F5E]">You haven't created any classes yet.</p>
                <Link href="/instructor/classes/new" className="inline-block mt-3 text-[#1A0F08] font-medium text-sm hover:text-[#2C1810]">
                  Create your first class →
                </Link>
              </div>
            ) : (
              classes.map((cls) => (
                <div key={cls.id} className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-[#2C1810] truncate">{cls.title}</h3>
                        <Badge label={cls.level} variant="amber" />
                        <Badge label={cls.is_published ? "Published" : "Draft"} variant={cls.is_published ? "green" : "stone"} />
                      </div>
                      <p className="text-sm text-[#8B6F5E]">
                        Rs. {parseFloat(cls.price).toLocaleString()} · {cls.duration_minutes} min · {cls.mode}
                      </p>
                      <p className="text-xs text-[#8B6F5E] mt-1">
                        {cls.upcoming_sessions.length} upcoming session{cls.upcoming_sessions.length !== 1 ? "s" : ""}
                        {cls.required_materials.length > 0 && ` · ${cls.required_materials.length} required material${cls.required_materials.length !== 1 ? "s" : ""}`}
                      </p>
                    </div>
                    <Link
                      href={`/classes/${cls.slug}`}
                      className="shrink-0 text-sm text-[#1A0F08] hover:text-[#2C1810] font-medium"
                    >
                      View →
                    </Link>
                  </div>

                  {/* Session list */}
                  {cls.upcoming_sessions.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {cls.upcoming_sessions.slice(0, 3).map((s) => (
                        <div key={s.id} className="flex items-center justify-between text-xs text-[#8B6F5E] bg-[#FDF6EC] rounded-lg px-3 py-1.5">
                          <span>{s.date} at {s.start_time.slice(0, 5)}</span>
                          <span>{s.seats_left}/{s.max_seats} seats left</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Bookings tab */}
        {activeTab === "bookings" && (
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <div className="text-center py-12 bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA]">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-[#8B6F5E]">No bookings yet for your classes.</p>
              </div>
            ) : (
              bookings.map((booking) => {
                const sessionDate = new Date(booking.session.date + "T" + booking.session.start_time);
                return (
                  <div key={booking.id} className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#2C1810]">{booking.user_name}</p>
                        <p className="text-xs text-[#8B6F5E]">{booking.user_email}</p>
                        <p className="text-sm text-[#8B6F5E] mt-1">
                          <span className="font-medium">{booking.class_title}</span>
                          {" · "}{sessionDate.toLocaleDateString("en-NP", { month: "short", day: "numeric", year: "numeric" })}
                          {" at "}{booking.session.start_time.slice(0, 5)}
                        </p>
                        {booking.certificate && (
                          <p className="text-xs text-green-600 mt-1">
                            🏆 Certificate: {booking.certificate.certificate_id.slice(0, 8).toUpperCase()}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge label={booking.status} variant={BOOKING_BADGE[booking.status]} />
                        {booking.status === "CONFIRMED" && (
                          <button
                            onClick={() => handleComplete(booking)}
                            disabled={completingId === booking.id}
                            className="text-xs font-semibold text-[#1A0F08] hover:text-[#2C1810] disabled:opacity-50"
                          >
                            {completingId === booking.id ? "Processing…" : "Mark Completed"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </>
  );
}
