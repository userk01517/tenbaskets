"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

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

interface CalendarProps {
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  availableDates: Date[];
  minDate?: Date;
}

export default function Calendar({ selectedDate, onDateSelect, availableDates, minDate = new Date() }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  ).getDay();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const isDateAvailable = (date: Date) => {
    return availableDates.some(availDate => 
      availDate.getDate() === date.getDate() &&
      availDate.getMonth() === date.getMonth() &&
      availDate.getFullYear() === date.getFullYear()
    );
  };

  const isDateSelected = (date: Date) => {
    if (!selectedDate) return false;
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const handleDateClick = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    if (isDateAvailable(date)) {
      onDateSelect(date);
    }
  };

  // Generate calendar grid
  const calendarDays = [];
  
  // Empty cells for days before month starts
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(
      <div key={`empty-${i}`} className="aspect-square" />
    );
  }

  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const isAvailable = isDateAvailable(date);
    const isSelected = isDateSelected(date);
    const isPast = date < minDate && !isAvailable;

    calendarDays.push(
      <button
        key={day}
        onClick={() => handleDateClick(day)}
        disabled={!isAvailable || isPast}
        className="aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-all disabled:cursor-not-allowed"
        style={{
          background: isSelected ? P.bg : isAvailable ? P.gold : 'transparent',
          color: isSelected ? P.cream : isAvailable ? P.dark : isPast ? P.borderM : P.head,
          fontFamily: "var(--font-body)",
          opacity: isPast ? 0.4 : 1,
        }}
      >
        {day}
      </button>
    );
  }

  return (
    <div className="p-4 rounded-xl" style={{ background: P.card, border: `1px solid ${P.borderL}` }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg hover:bg-opacity-80 transition-colors"
            style={{ background: P.borderL }}
            aria-label="Previous month"
          >
            <ChevronLeft size={18} color={P.head} strokeWidth={2.5} />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg hover:bg-opacity-80 transition-colors"
            style={{ background: P.borderL }}
            aria-label="Next month"
          >
            <ChevronRight size={18} color={P.head} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div
            key={day}
            className="aspect-square flex items-center justify-center text-xs font-semibold"
            style={{ color: P.muted, fontFamily: "var(--font-body)" }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-4" style={{ borderTop: `1px solid ${P.borderL}` }}>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ background: P.gold }} />
          <span className="text-xs" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
            Available
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ background: P.bg }} />
          <span className="text-xs" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
            Selected
          </span>
        </div>
      </div>
    </div>
  );
}
