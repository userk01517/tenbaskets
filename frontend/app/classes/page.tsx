"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/catalog/Pagination";
import { classesService } from "@/services/classesService";
import {
  BakingClassSummary,
  CLASS_LEVEL_LABELS,
  CLASS_LEVEL_COLORS,
  CLASS_MODE_LABELS,
  ClassLevel,
  ClassMode,
} from "@/types/classes";
import { PaginatedResponse } from "@/types/catalog";

const LEVELS: ClassLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
const MODES: ClassMode[] = ["ONLINE", "OFFLINE"];

function ClassCard({ cls }: { cls: BakingClassSummary }) {
  return (
    <Link
      href={`/classes/${cls.slug}`}
      className="group bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
    >
      {/* Cover image */}
      <div className="relative h-44 bg-[#F5ECD7] overflow-hidden">
        {cls.cover_image ? (
          <Image
            src={cls.cover_image}
            alt={cls.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            🎓
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CLASS_LEVEL_COLORS[cls.level]}`}>
            {CLASS_LEVEL_LABELS[cls.level]}
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#2C1810]/70 text-[#FDF6EC]">
            {CLASS_MODE_LABELS[cls.mode]}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs text-[#2C1810] font-medium mb-1 truncate">
          {cls.instructor.user.first_name} {cls.instructor.user.last_name}
        </p>
        <h3 className="font-bold text-[#2C1810] text-base leading-snug mb-3 line-clamp-2 group-hover:text-[#1A0F08] transition-colors">
          {cls.title}
        </h3>

        <div className="mt-auto flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-[#2C1810]">
              Rs. {parseFloat(cls.price).toLocaleString()}
            </p>
            <p className="text-xs text-[#8B6F5E]">{cls.duration_minutes} min</p>
          </div>
          <div className="text-right">
            {cls.upcoming_session_count > 0 ? (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                {cls.upcoming_session_count} session{cls.upcoming_session_count > 1 ? "s" : ""}
              </span>
            ) : (
              <span className="text-xs bg-[#EDD9BA] text-[#8B6F5E] px-2 py-1 rounded-full">
                No upcoming sessions
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function ClassesPage() {
  const [data, setData] = useState<PaginatedResponse<BakingClassSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [mode, setMode] = useState("");
  const [page, setPage] = useState(1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search]);

  useEffect(() => {
    setLoading(true);
    classesService.getClasses({ search: debouncedSearch, level, mode, page })
      .then(setData)
      .finally(() => setLoading(false));
  }, [debouncedSearch, level, mode, page]);

  const totalPages = data ? Math.ceil(data.count / 12) : 0;

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#2C1810]">Baking Classes</h1>
          {data && <p className="text-sm text-[#8B6F5E] mt-0.5">{data.count} class{data.count !== 1 ? "es" : ""}</p>}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search classes…"
            className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
          />
          <select
            value={level}
            onChange={(e) => { setLevel(e.target.value); setPage(1); }}
            className="px-3 py-2.5 text-sm rounded-xl border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
          >
            <option value="">All levels</option>
            {LEVELS.map((l) => <option key={l} value={l}>{CLASS_LEVEL_LABELS[l]}</option>)}
          </select>
          <select
            value={mode}
            onChange={(e) => { setMode(e.target.value); setPage(1); }}
            className="px-3 py-2.5 text-sm rounded-xl border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
          >
            <option value="">All modes</option>
            {MODES.map((m) => <option key={m} value={m}>{CLASS_MODE_LABELS[m]}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64"><Spinner /></div>
        ) : data?.results.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🎓</div>
            <h3 className="text-lg font-semibold text-[#1A0F08] mb-2">No classes found</h3>
            <p className="text-[#8B6F5E] text-sm">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data?.results.map((cls) => <ClassCard key={cls.id} cls={cls} />)}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
