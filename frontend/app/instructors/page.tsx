"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import { classesService } from "@/services/classesService";
import { InstructorProfile } from "@/types/classes";

function InstructorCard({ instructor }: { instructor: InstructorProfile }) {
  const rating = parseFloat(instructor.rating);
  return (
    <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow">
      {/* Avatar */}
      <div className="w-20 h-20 rounded-full bg-[#2C1810] text-[#FDF6EC] flex items-center justify-center text-2xl font-bold mb-4 relative overflow-hidden">
        {instructor.user.avatar ? (
          <Image src={instructor.user.avatar} alt={instructor.user.first_name} fill className="object-cover" sizes="80px" />
        ) : (
          <span>{instructor.user.first_name[0]}{instructor.user.last_name[0]}</span>
        )}
      </div>

      <h3 className="font-bold text-[#2C1810] text-base">
        {instructor.user.first_name} {instructor.user.last_name}
        {instructor.is_verified && <span className="ml-1 text-[#2C1810] text-sm">✓</span>}
      </h3>
      <p className="text-sm text-[#2C1810] font-medium mt-0.5">{instructor.specialization || "Baking Instructor"}</p>

      <div className="flex items-center gap-4 mt-3 text-sm text-[#8B6F5E]">
        <span>{instructor.years_experience} yrs exp</span>
        {rating > 0 && (
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4 text-[#C4846A] fill-[#C4846A]" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            {rating.toFixed(1)}
          </span>
        )}
      </div>

      {instructor.bio && (
        <p className="text-sm text-[#8B6F5E] mt-3 line-clamp-3 leading-relaxed">{instructor.bio}</p>
      )}

      <Link
        href={`/classes?instructor=${instructor.id}`}
        className="mt-4 text-sm font-semibold text-[#1A0F08] hover:text-[#2C1810] transition-colors"
      >
        View classes →
      </Link>
    </div>
  );
}

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<InstructorProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    classesService.getInstructors()
      .then(setInstructors)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#2C1810]">Our Instructors</h1>
          <p className="text-[#8B6F5E] text-sm mt-1">
            Learn from Nepal's most passionate and verified baking experts.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64"><Spinner /></div>
        ) : instructors.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">👨‍🍳</div>
            <h2 className="text-lg font-semibold text-[#1A0F08] mb-2">No instructors yet</h2>
            <p className="text-[#8B6F5E] text-sm">Check back soon — our instructor community is growing.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructors.map((inst) => <InstructorCard key={inst.id} instructor={inst} />)}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
