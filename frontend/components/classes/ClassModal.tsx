"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { BakingClassSummary, CLASS_LEVEL_LABELS, CLASS_LEVEL_COLORS } from "@/types/classes";
import { X, Plus, Minus, Check } from "lucide-react";
import { useState, useEffect } from "react";
import Calendar from "@/components/ui/Calendar";

const P = {
  card: "#2D0C19",
  borderL: "#4B1A2F",
  borderM: "#64263E",
  muted: "#C59BA8",
  head: "#FFF6F8",
  rose: "#D15A7B",
  gold: "#B9653F",
  cream: "#FFF6F8",
  bg: "#4B1A2F",
  dark: "#12040A",
};

interface IngredientItem {
  name: string;
  quantity: number;
  selected: boolean;
}

interface ClassModalProps {
  classData: BakingClassSummary | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ClassModal({ classData, isOpen, onClose }: ClassModalProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [showIngredients, setShowIngredients] = useState(false);

  // Reset imageLoaded when class changes
  useEffect(() => {
    setImageLoaded(false);
    setSelectedDate(null);
    setSelectedTime("");
    setShowIngredients(false);
  }, [classData?.id]);

  // Parse and initialize ingredients
  useEffect(() => {
    if (!classData) return;
    
    const descriptionLines = classData.description.split('\n');
    const ingredientsLine = descriptionLines.find(line => 
      line.startsWith('Ingredients:') || line.startsWith('Made with:')
    );
    
    if (ingredientsLine) {
      const ingredientsText = ingredientsLine.replace(/^(Ingredients:|Made with:)\s*/, '');
      const ingredientsList = ingredientsText.split(',').map(ing => ing.trim()).filter(ing => ing.length > 0);
      
      setIngredients(ingredientsList.map(name => ({
        name,
        quantity: 1,
        selected: false,
      })));
    }
  }, [classData]);

  if (!classData) return null;

  // Extract description
  const descriptionLines = classData.description.split('\n');
  const mainDescription = descriptionLines[0];

  // Get available sessions from class data
  const sessions = classData.available_sessions || [];
  
  // Convert to Date objects with times
  const availableDateTimes = sessions.map(session => {
    const [year, month, day] = session.date.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day); // month is 0-indexed
    return {
      date: dateObj,
      time: session.time,
      seatsLeft: session.seats_left,
    };
  });

  const availableDates = availableDateTimes.map(dt => dt.date);

  // Get available times for selected date
  const availableTimes = selectedDate
    ? availableDateTimes
        .filter(dt => 
          dt.date.getDate() === selectedDate.getDate() &&
          dt.date.getMonth() === selectedDate.getMonth() &&
          dt.date.getFullYear() === selectedDate.getFullYear()
        )
        .map(dt => ({ time: dt.time, seatsLeft: dt.seatsLeft }))
    : [];

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(""); // Reset time when date changes
  };

  const toggleIngredient = (index: number) => {
    setIngredients(prev => prev.map((ing, i) => 
      i === index ? { ...ing, selected: !ing.selected } : ing
    ));
  };

  const updateQuantity = (index: number, delta: number) => {
    setIngredients(prev => prev.map((ing, i) => 
      i === index ? { ...ing, quantity: Math.max(1, ing.quantity + delta) } : ing
    ));
  };

  const selectedIngredientsCount = ingredients.filter(ing => ing.selected).length;

  const handleAddIngredientsToCart = () => {
    const selected = ingredients.filter(ing => ing.selected);
    if (selected.length === 0) {
      alert('Please select at least one ingredient');
      return;
    }
    console.log('Adding to cart:', selected);
    alert(`Added ${selected.length} ingredient(s) to cart:\n\n${selected.map(ing => `${ing.quantity}x ${ing.name}`).join('\n')}`);
  };

  const handleBookClass = () => {
    if (!selectedDate) {
      alert('Please select a class date from the calendar');
      return;
    }
    if (!selectedTime) {
      alert('Please select a time slot');
      return;
    }
    const dateStr = selectedDate.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    console.log('Booking class for:', dateStr, selectedTime);
    alert(`Booking "${classData.title}" for:\n${dateStr} at ${selectedTime}`);
  };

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
            className="fixed inset-0 z-50"
            style={{ background: "rgba(18, 4, 10, 0.75)", backdropFilter: "blur(4px)" }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl pointer-events-auto"
              style={{ background: P.card, border: `2px solid ${P.borderL}` }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 rounded-full transition-colors"
                style={{ background: "rgba(75, 26, 47, 0.95)", color: P.head }}
                aria-label="Close"
              >
                <X size={24} strokeWidth={2} />
              </button>

              {/* Content */}
              <div className="overflow-y-auto max-h-[90vh]">
                <div className="grid md:grid-cols-2 gap-8 p-8">
                  {/* Left: Image */}
                  <div className="relative aspect-square rounded-2xl overflow-hidden" style={{ background: P.bg }}>
                    {classData.cover_image ? (
                      <>
                        {!imageLoaded && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin"
                              style={{ borderColor: `${P.gold} transparent ${P.gold} ${P.gold}` }} />
                          </div>
                        )}
                        <Image
                          src={classData.cover_image}
                          alt={classData.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 50vw"
                          priority={true}
                          quality={90}
                          loading="eager"
                          onLoadingComplete={() => setImageLoaded(true)}
                          style={{ opacity: imageLoaded ? 1 : 0, transition: 'opacity 0.2s ease-in-out' }}
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-9xl">🎓</div>
                    )}
                    
                    {/* Level Badge */}
                    <div className="absolute top-4 left-4">
                      <span 
                        className={`text-sm font-semibold px-3 py-1.5 rounded-full ${CLASS_LEVEL_COLORS[classData.level]}`}
                        style={{
                          fontFamily: "var(--font-body)",
                        }}
                      >
                        {CLASS_LEVEL_LABELS[classData.level]}
                      </span>
                    </div>
                  </div>

                  {/* Right: Details */}
                  <div className="flex flex-col">
                    <h2 className="text-3xl font-semibold mb-4" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                      {classData.title}
                    </h2>

                    <p className="text-base leading-relaxed mb-4" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                      {mainDescription}
                    </p>

                    {/* Class Details */}
                    <div className="flex items-center gap-6 mb-6 pb-6" style={{ borderBottom: `1px solid ${P.borderL}` }}>
                      <div>
                        <p className="text-xs font-medium mb-1" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                          Duration
                        </p>
                        <p className="text-base font-semibold" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                          {classData.duration_minutes} minutes
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium mb-1" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                          Max Students
                        </p>
                        <p className="text-base font-semibold" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                          {classData.max_students} seats
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium mb-1" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                          Sessions
                        </p>
                        {classData.upcoming_session_count > 0 ? (
                          <p className="text-base font-semibold" style={{ color: "#10b981", fontFamily: "var(--font-body)" }}>
                            {classData.upcoming_session_count} upcoming
                          </p>
                        ) : (
                          <p className="text-base font-semibold" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                            None scheduled
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Select Class Date with Calendar */}
                    {classData.upcoming_session_count > 0 && (
                      <div className="mb-6">
                        <label className="block text-sm font-semibold mb-3" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                          Select Class Date & Time
                        </label>
                        
                        {/* Calendar Component */}
                        <Calendar
                          selectedDate={selectedDate}
                          onDateSelect={handleDateSelect}
                          availableDates={availableDates}
                        />

                        {/* Time Slots (shown after date selection) */}
                        {selectedDate && availableTimes.length > 0 && (
                          <div className="mt-4 p-4 rounded-xl" style={{ background: P.card, border: `1px solid ${P.borderL}` }}>
                            <p className="text-sm font-semibold mb-3" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                              Available Times:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {availableTimes.map((slot, index) => (
                                <button
                                  key={index}
                                  onClick={() => setSelectedTime(slot.time)}
                                  className="px-4 py-2.5 rounded-lg font-medium text-sm transition-all flex flex-col items-center"
                                  style={{
                                    background: selectedTime === slot.time ? P.gold : P.card,
                                    color: P.cream,
                                    border: `1px solid ${selectedTime === slot.time ? P.gold : P.borderM}`,
                                    fontFamily: "var(--font-body)",
                                  }}
                                >
                                  <span className="font-semibold">{slot.time}</span>
                                  <span className="text-xs mt-0.5" style={{ 
                                    color: selectedTime === slot.time ? P.cream : P.muted,
                                    opacity: 0.8 
                                  }}>
                                    {slot.seatsLeft} seats left
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {!selectedDate && (
                          <p className="text-xs mt-3" style={{ color: P.rose, fontFamily: "var(--font-body)" }}>
                            ⚠️ Please select a date from the calendar above
                          </p>
                        )}
                        
                        {selectedDate && !selectedTime && (
                          <p className="text-xs mt-3" style={{ color: P.rose, fontFamily: "var(--font-body)" }}>
                            ⚠️ Please select a time slot
                          </p>
                        )}
                      </div>
                    )}

                    {/* Ingredients Shopping */}
                    {ingredients.length > 0 && (
                      <div className="mb-6">
                        <button
                          onClick={() => setShowIngredients(!showIngredients)}
                          className="w-full flex items-center justify-between p-4 rounded-xl transition-all hover:shadow-sm"
                          style={{ background: P.card, border: `1px solid ${P.borderL}` }}
                        >
                          <div className="text-left">
                            <h4 className="text-sm font-semibold mb-1" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                              🛒 Shop Ingredients
                            </h4>
                            <p className="text-xs" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                              {selectedIngredientsCount > 0 
                                ? `${selectedIngredientsCount} ingredient${selectedIngredientsCount > 1 ? 's' : ''} selected`
                                : 'Select ingredients to add to cart'}
                            </p>
                          </div>
                          <motion.div
                            animate={{ rotate: showIngredients ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                              <path d="M5 7.5L10 12.5L15 7.5" stroke={P.head} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </motion.div>
                        </button>

                        <AnimatePresence>
                          {showIngredients && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 p-4 rounded-xl space-y-2" style={{ background: P.card, border: `1px solid ${P.borderL}` }}>
                                <p className="text-xs mb-3" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                                  Select ingredients you need and adjust quantities:
                                </p>
                                {ingredients.map((ingredient, index) => (
                                  <div
                                    key={index}
                                    className="flex items-center justify-between p-3 rounded-lg transition-all"
                                    style={{
                                      background: ingredient.selected ? P.borderL : 'transparent',
                                      border: `1px solid ${ingredient.selected ? P.borderM : P.borderL}`,
                                    }}
                                  >
                                    <label className="flex items-center gap-3 flex-1 cursor-pointer">
                                      <div className="relative">
                                        <input
                                          type="checkbox"
                                          checked={ingredient.selected}
                                          onChange={() => toggleIngredient(index)}
                                          className="w-5 h-5 rounded cursor-pointer opacity-0 absolute"
                                        />
                                        <div
                                          className="w-5 h-5 rounded border-2 flex items-center justify-center transition-all"
                                          style={{
                                            borderColor: ingredient.selected ? P.gold : P.borderM,
                                            background: ingredient.selected ? P.gold : 'transparent',
                                          }}
                                        >
                                          {ingredient.selected && <Check size={14} color={P.cream} strokeWidth={3} />}
                                        </div>
                                      </div>
                                      <span className="text-sm capitalize" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                                        {ingredient.name}
                                      </span>
                                    </label>
                                    
                                    {ingredient.selected && (
                                      <div className="flex items-center gap-2">
                                        <button
                                          onClick={() => updateQuantity(index, -1)}
                                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:opacity-80"
                                          style={{ background: P.borderM }}
                                        >
                                          <Minus size={14} color={P.head} strokeWidth={2.5} />
                                        </button>
                                        <span className="w-8 text-center text-sm font-semibold" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                                          {ingredient.quantity}
                                        </span>
                                        <button
                                          onClick={() => updateQuantity(index, 1)}
                                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:opacity-80"
                                          style={{ background: P.borderM }}
                                        >
                                          <Plus size={14} color={P.head} strokeWidth={2.5} />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                                
                                {selectedIngredientsCount > 0 && (
                                  <button
                                    onClick={handleAddIngredientsToCart}
                                    className="w-full mt-3 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
                                    style={{ background: P.gold, color: P.dark, fontFamily: "var(--font-body)" }}
                                  >
                                    Add {selectedIngredientsCount} Ingredient{selectedIngredientsCount > 1 ? 's' : ''} to Cart
                                  </button>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-baseline gap-3 mb-6">
                      <span className="text-3xl font-bold" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                        Rs. {parseFloat(classData.price).toLocaleString()}
                      </span>
                      <span className="text-sm" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                        per person
                      </span>
                    </div>

                    {/* Book Class Button */}
                    <button
                      onClick={handleBookClass}
                      disabled={classData.upcoming_session_count === 0}
                      className="w-full py-3 px-6 rounded-xl font-semibold text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        background: classData.upcoming_session_count > 0 ? P.gold : P.borderM,
                        color: P.cream,
                        fontFamily: "var(--font-body)"
                      }}
                    >
                      {classData.upcoming_session_count > 0 ? "Book This Class" : "No Sessions Available"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
