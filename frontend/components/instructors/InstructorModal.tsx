"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { InstructorProfile } from "@/types/classes";

interface InstructorModalProps {
  instructor: InstructorProfile | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function InstructorModal({ instructor, isOpen, onClose }: InstructorModalProps) {
  if (!instructor) return null;

  const rating = parseFloat(instructor.rating);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 z-[60] backdrop-blur-md"
          />

          {/* Modal */}
          <div
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[70]"
            style={{ 
              width: "95vw",
              maxWidth: "1200px",
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              style={{ 
                borderRadius: "20px",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
                overflow: "hidden"
              }}
            >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 z-20 p-2 rounded-full transition-all hover:scale-110"
              style={{ background: "rgba(16,4,10,0.8)", backdropFilter: "blur(10px)" }}
            >
              <svg className="w-5 h-5" fill="none" stroke="#FFF6F8" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex flex-row h-[650px]">
              {/* Image Section - Left */}
              <div className="w-[45%] relative">
                {instructor.user.avatar ? (
                  <img
                    src={instructor.user.avatar}
                    alt={`${instructor.user.first_name} ${instructor.user.last_name}`}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: "center top" }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#B9653F] via-[#D28A66] to-[#761634] flex items-center justify-center">
                    <div className="text-9xl text-white/90 font-bold" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
                      {instructor.user.first_name[0]}{instructor.user.last_name[0]}
                    </div>
                  </div>
                )}
              </div>

              {/* Content Section - Right */}
              <div className="w-[55%] p-12 flex flex-col justify-center" style={{ background: "#2D0C19" }}>
                {/* Specialization Badge */}
                <div className="mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-2 rounded-lg inline-block"
                    style={{ background: "#B9653F", color: "#FFF6F8" }}>
                    {instructor.specialization}
                  </span>
                </div>
                
                {/* Name */}
                <h2 className="text-5xl font-bold mb-4" 
                  style={{ 
                    color: "#FFF6F8",
                    fontFamily: "var(--font-display), Georgia, serif",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1"
                  }}>
                  {instructor.user.first_name} {instructor.user.last_name}
                  {instructor.is_verified && (
                    <span className="ml-2 inline-block align-middle">
                      <svg className="w-6 h-6 inline" viewBox="0 0 24 24" fill="#D15A7B">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </span>
                  )}
                </h2>

                {/* Stats */}
                <div className="flex items-center gap-5 mb-5">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="#C59BA8" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-sm font-semibold" style={{ color: "#C59BA8" }}>
                      {instructor.years_experience} years
                    </span>
                  </div>
                  {rating > 0 && (
                    <div className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 fill-[#B9653F]" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-sm font-semibold" style={{ color: "#C59BA8" }}>
                        {rating.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Bio */}
                <p className="text-lg leading-relaxed mb-8" 
                  style={{ color: "#EAD9DF" }}>
                  {instructor.bio}
                </p>

                {/* Action Button */}
                <button
                  onClick={onClose}
                  className="w-full py-3.5 px-8 rounded-full text-sm font-bold uppercase tracking-widest transition-all hover:scale-[1.02]"
                  style={{ background: "#12040A", color: "#FFF6F8" }}
                >
                  Close
                </button>
              </div>
            </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
