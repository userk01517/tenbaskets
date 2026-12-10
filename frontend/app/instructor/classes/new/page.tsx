"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { catalogService } from "@/services/catalogService";
import api from "@/lib/api";
import { Product } from "@/types/catalog";
import { ClassLevel, ClassMode } from "@/types/classes";
import toast from "react-hot-toast";
import axios from "axios";

interface ClassForm {
  title: string;
  description: string;
  level: ClassLevel;
  price: string;
  duration_minutes: string;
  mode: ClassMode;
  is_published: boolean;
}

interface SessionForm {
  date: string;
  start_time: string;
  max_seats: string;
  venue: string;
  meeting_link: string;
}

const EMPTY_CLASS: ClassForm = {
  title: "",
  description: "",
  level: "BEGINNER",
  price: "",
  duration_minutes: "60",
  mode: "OFFLINE",
  is_published: false,
};

const EMPTY_SESSION: SessionForm = {
  date: "",
  start_time: "10:00",
  max_seats: "10",
  venue: "",
  meeting_link: "",
};

export default function NewClassPage() {
  const { isLoading: authLoading } = useRequireAuth("INSTRUCTOR");
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<ClassForm>(EMPTY_CLASS);
  const [sessions, setSessions] = useState<SessionForm[]>([{ ...EMPTY_SESSION }]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<number[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");

  useEffect(() => {
    setProductsLoading(true);
    catalogService.getProducts({ page: 1 })
      .then((res) => setProducts(res.results))
      .catch(() => {})
      .finally(() => setProductsLoading(false));
  }, []);

  const setField = (f: keyof ClassForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [f]: e.target.value }));

  const setSessionField = (index: number, field: keyof SessionForm) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => setSessions((prev) => prev.map((s, i) => i === index ? { ...s, [field]: e.target.value } : s));

  const addSession = () => setSessions((prev) => [...prev, { ...EMPTY_SESSION }]);
  const removeSession = (index: number) => setSessions((prev) => prev.filter((_, i) => i !== index));

  const toggleMaterial = (id: number) => {
    setSelectedMaterialIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const validateStep1 = () => {
    if (!form.title.trim()) { toast.error("Class title is required."); return false; }
    if (!form.price || parseFloat(form.price) <= 0) { toast.error("Enter a valid price."); return false; }
    if (!form.duration_minutes || parseInt(form.duration_minutes) < 15) { toast.error("Duration must be at least 15 minutes."); return false; }
    return true;
  };

  const validateStep2 = () => {
    for (let i = 0; i < sessions.length; i++) {
      const s = sessions[i];
      if (!s.date) { toast.error(`Session ${i + 1}: date is required.`); return false; }
      if (!s.start_time) { toast.error(`Session ${i + 1}: start time is required.`); return false; }
      if (!s.max_seats || parseInt(s.max_seats) < 1) { toast.error(`Session ${i + 1}: seats must be at least 1.`); return false; }
      if (form.mode === "ONLINE" && !s.meeting_link) { toast.error(`Session ${i + 1}: meeting link is required for online classes.`); return false; }
    }
    return true;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // 1. Create the class
      const classRes = await api.post("/instructor/classes/", {
        title: form.title.trim(),
        description: form.description.trim(),
        level: form.level,
        price: form.price,
        duration_minutes: parseInt(form.duration_minutes),
        mode: form.mode,
        is_published: form.is_published,
        required_material_ids: selectedMaterialIds,
      });
      const created = classRes.data.baking_class ?? classRes.data;
      const slug: string = created.slug;

      // 2. Create sessions (use slug — backend uses slug-based URL)
      await Promise.all(
        sessions.map((s) =>
          api.post(`/instructor/classes/${slug}/sessions/`, {
            date: s.date,
            start_time: s.start_time,
            max_seats: parseInt(s.max_seats),
            venue: s.venue || undefined,
            meeting_link: s.meeting_link || undefined,
          })
        )
      );

      setCreatedSlug(slug);
      toast.success("Class created successfully! 🎓");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Failed to create class.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (<><div className="flex justify-center items-center h-96"><Spinner /></div></>);
  }

  // Success state
  if (createdSlug) {
    return (
      <>
        <main className="max-w-lg mx-auto px-4 py-24 text-center">
          <div className="text-6xl mb-5">🎉</div>
          <h1 className="text-2xl font-bold text-[#FFF6F8] mb-2">Class Created!</h1>
          <p className="text-[#C59BA8] mb-8">Your class has been created{form.is_published ? " and is now live" : " as a draft"}.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href={`/classes/${createdSlug}`} className="px-6 py-3 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-semibold rounded-xl text-sm transition-colors">
              View Class →
            </Link>
            <Link href="/instructor/dashboard" className="px-6 py-3 bg-[#2D0C19] border border-[#64263E] hover:border-[#64263E] text-[#F1C0CC] font-semibold rounded-xl text-sm transition-colors">
              Back to Dashboard
            </Link>
          </div>
        </main>
      </>
    );
  }

  const filteredProducts = products.filter((p) =>
    !productSearch.trim() || p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#C59BA8] mb-4 flex items-center gap-1.5">
          <Link href="/instructor/dashboard" className="hover:text-[#F1C0CC]">Dashboard</Link>
          <span>/</span>
          <span className="text-[#F1C0CC] font-medium">New Class</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#FFF6F8]">Create a New Class</h1>
          <p className="text-[#C59BA8] text-sm mt-0.5">Fill in the details, add sessions, and choose required materials.</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {([1, 2, 3] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                step > s ? "bg-[#761634] text-[#FFF6F8]" : step === s ? "bg-[#12040A] text-[#FFF6F8] ring-4 ring-[#4B1A2F]" : "bg-[#3A1120] text-[#C59BA8]"
              }`}>
                {step > s ? "✓" : s}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step === s ? "text-[#FFF6F8]" : "text-[#C59BA8]"}`}>
                {["Class Info", "Sessions", "Materials"][i]}
              </span>
              {i < 2 && <div className="w-8 h-px bg-[#4B1A2F] mx-1" />}
            </div>
          ))}
        </div>

        {/* Step 1 — Class Info */}
        {step === 1 && (
          <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6 space-y-5">
            <h2 className="font-bold text-[#FFF6F8]">Class Information</h2>

            <div>
              <label className="block text-sm font-medium text-[#F1C0CC] mb-1">Title <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={form.title}
                onChange={setField("title")}
                placeholder="e.g. Beginner Chocolate Cake Baking"
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#F1C0CC] mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={setField("description")}
                rows={4}
                placeholder="Describe what students will learn, prerequisites, and what to bring…"
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#F1C0CC] mb-1">Level <span className="text-red-500">*</span></label>
                <select value={form.level} onChange={setField("level")} className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]">
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#F1C0CC] mb-1">Mode <span className="text-red-500">*</span></label>
                <select value={form.mode} onChange={setField("mode")} className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]">
                  <option value="OFFLINE">In-Person</option>
                  <option value="ONLINE">Online</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#F1C0CC] mb-1">Price (Rs.) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  value={form.price}
                  onChange={setField("price")}
                  min="0"
                  step="1"
                  placeholder="1500"
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#F1C0CC] mb-1">Duration (minutes) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  value={form.duration_minutes}
                  onChange={setField("duration_minutes")}
                  min="15"
                  step="15"
                  placeholder="60"
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_published"
                checked={form.is_published}
                onChange={(e) => setForm((prev) => ({ ...prev, is_published: e.target.checked }))}
                className="w-4 h-4 accent-[#B9653F]"
              />
              <label htmlFor="is_published" className="text-sm font-medium text-[#F1C0CC]">
                Publish immediately (uncheck to save as draft)
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => { if (validateStep1()) setStep(2); }}
                className="px-6 py-2.5 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-semibold rounded-xl text-sm transition-colors"
              >
                Next: Sessions →
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Sessions */}
        {step === 2 && (
          <div className="space-y-4">
            {sessions.map((session, index) => (
              <div key={index} className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#FFF6F8]">Session {index + 1}</h3>
                  {sessions.length > 1 && (
                    <button
                      onClick={() => removeSession(index)}
                      className="text-xs text-red-500 hover:text-red-600 font-medium"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#FFF6F8] mb-1">Date *</label>
                    <input
                      type="date"
                      value={session.date}
                      onChange={setSessionField(index, "date")}
                      min={new Date().toISOString().slice(0, 10)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#FFF6F8] mb-1">Start Time *</label>
                    <input
                      type="time"
                      value={session.start_time}
                      onChange={setSessionField(index, "start_time")}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#FFF6F8] mb-1">Max Seats *</label>
                    <input
                      type="number"
                      value={session.max_seats}
                      onChange={setSessionField(index, "max_seats")}
                      min="1"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
                    />
                  </div>
                  {form.mode === "OFFLINE" ? (
                    <div>
                      <label className="block text-xs font-medium text-[#FFF6F8] mb-1">Venue</label>
                      <input
                        type="text"
                        value={session.venue}
                        onChange={setSessionField(index, "venue")}
                        placeholder="e.g. Thamel Studio, Kathmandu"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
                      />
                    </div>
                  ) : (
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-[#FFF6F8] mb-1">Meeting Link *</label>
                      <input
                        type="url"
                        value={session.meeting_link}
                        onChange={setSessionField(index, "meeting_link")}
                        placeholder="https://meet.google.com/..."
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E]"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}

            <button
              onClick={addSession}
              className="w-full py-3 border-2 border-dashed border-[#64263E] rounded-2xl text-sm font-medium text-[#C59BA8] hover:border-[#64263E] hover:text-[#F1C0CC] transition-colors"
            >
              + Add Another Session
            </button>

            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(1)} className="px-5 py-2.5 text-[#FFF6F8] font-semibold text-sm hover:text-[#FFF6F8] transition-colors">
                ← Back
              </button>
              <button
                onClick={() => { if (validateStep2()) setStep(3); }}
                className="px-6 py-2.5 bg-[#12040A] hover:bg-[#10040A] text-[#FFF6F8] font-semibold rounded-xl text-sm transition-colors"
              >
                Next: Materials →
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Materials */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
              <h2 className="font-bold text-[#FFF6F8] mb-1">Required Materials</h2>
              <p className="text-sm text-[#C59BA8] mb-4">
                Select products from the catalog that students will need. They can add all of them to their cart with one click.
              </p>

              {selectedMaterialIds.length > 0 && (
                <div className="mb-4 p-3 rounded-xl bg-[#1A0710] border border-[#4B1A2F]">
                  <p className="text-xs font-semibold text-[#F1C0CC]">
                    {selectedMaterialIds.length} material{selectedMaterialIds.length !== 1 ? "s" : ""} selected
                  </p>
                </div>
              )}

              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products…"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#64263E] bg-[#2D0C19] focus:outline-none focus:ring-2 focus:ring-[#64263E] mb-3"
              />

              {productsLoading ? (
                <div className="flex justify-center py-8"><Spinner /></div>
              ) : (
                <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                  {filteredProducts.map((product) => {
                    const isSelected = selectedMaterialIds.includes(product.id);
                    return (
                      <label
                        key={product.id}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-colors ${
                          isSelected ? "border-[#64263E] bg-[#1A0710]" : "border-[#4B1A2F] hover:bg-[#2D0C19]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleMaterial(product.id)}
                          className="w-4 h-4 accent-[#B9653F]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#FFF6F8] truncate">{product.name}</p>
                          <p className="text-xs text-[#C59BA8]">{product.category?.name ?? "Uncategorised"} · Rs. {parseFloat(product.final_price).toLocaleString()}</p>
                        </div>
                        {!product.in_stock && (
                          <span className="text-xs text-red-500 font-medium shrink-0">Out of stock</span>
                        )}
                      </label>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <p className="text-center text-sm text-[#C59BA8] py-6">No products found.</p>
                  )}
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-5 text-sm text-[#FFF6F8] space-y-1.5">
              <p className="font-bold text-[#FFF6F8] mb-3">Review Summary</p>
              <div className="flex justify-between"><span>Title</span><span className="font-medium text-[#FFF6F8] max-w-[200px] text-right truncate">{form.title}</span></div>
              <div className="flex justify-between"><span>Level & Mode</span><span className="font-medium text-[#FFF6F8]">{form.level} · {form.mode}</span></div>
              <div className="flex justify-between"><span>Price</span><span className="font-medium text-[#FFF6F8]">Rs. {form.price}</span></div>
              <div className="flex justify-between"><span>Duration</span><span className="font-medium text-[#FFF6F8]">{form.duration_minutes} min</span></div>
              <div className="flex justify-between"><span>Sessions</span><span className="font-medium text-[#FFF6F8]">{sessions.length}</span></div>
              <div className="flex justify-between"><span>Materials</span><span className="font-medium text-[#FFF6F8]">{selectedMaterialIds.length}</span></div>
              <div className="flex justify-between"><span>Status</span><span className={`font-semibold ${form.is_published ? "text-green-600" : "text-[#FFF6F8]"}`}>{form.is_published ? "Published" : "Draft"}</span></div>
            </div>

            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(2)} className="px-5 py-2.5 text-[#FFF6F8] font-semibold text-sm hover:text-[#FFF6F8] transition-colors">
                ← Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2.5 bg-[#12040A] hover:bg-[#10040A] disabled:bg-[#4B1A2F] text-[#FFF6F8] font-semibold rounded-xl text-sm transition-colors flex items-center gap-2"
              >
                {submitting ? (
                  <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg> Creating…</>
                ) : (
                  `🎓 ${form.is_published ? "Create & Publish" : "Save as Draft"}`
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
