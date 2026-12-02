"use client";

import { useEffect, useState } from "react";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { adminService } from "@/services/adminService";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { InstructorProfile } from "@/types/classes";
import toast from "react-hot-toast";

export default function AdminInstructorsPage() {
  const { isLoading: authLoading } = useRequireAuth("ADMIN");
  const [instructors, setInstructors] = useState<InstructorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    if (authLoading) return;
    adminService.getInstructors().then(setInstructors).finally(() => setLoading(false));
  }, [authLoading]);

  const handleToggleVerify = async (instructor: InstructorProfile) => {
    setTogglingId(instructor.id);
    try {
      const updated = await adminService.verifyInstructor(instructor.id, !instructor.is_verified);
      setInstructors((prev) => prev.map((i) => (i.id === instructor.id ? updated : i)));
      toast.success(`Instructor ${updated.is_verified ? "verified" : "unverified"}.`);
    } catch {
      toast.error("Could not update instructor.");
    } finally {
      setTogglingId(null);
    }
  };

  if (authLoading || loading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  return (
    <>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-[#2C1810] mb-6">Instructors</h1>
        <div className="space-y-3">
          {instructors.map((inst) => (
            <div key={inst.id} className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-[#2C1810]">{inst.user.first_name} {inst.user.last_name}</p>
                  <Badge label={inst.is_verified ? "Verified" : "Unverified"} variant={inst.is_verified ? "green" : "stone"} />
                </div>
                <p className="text-sm text-[#8B6F5E]">{inst.user.email}</p>
                <p className="text-xs text-[#8B6F5E] mt-0.5">{inst.specialization} · {inst.years_experience} yrs · Rating: {inst.rating}</p>
              </div>
              <button
                onClick={() => handleToggleVerify(inst)}
                disabled={togglingId === inst.id}
                className={`shrink-0 px-4 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 ${
                  inst.is_verified
                    ? "bg-[#EDD9BA] text-[#2C1810] hover:bg-[#D4A574]"
                    : "bg-[#2C1810] text-[#FDF6EC] hover:bg-[#1A0F08]"
                }`}
              >
                {togglingId === inst.id ? "…" : inst.is_verified ? "Unverify" : "Verify"}
              </button>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
