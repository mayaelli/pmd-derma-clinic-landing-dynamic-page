"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Calendar,
  Clock,
  X,
  CheckCircle2,
  Stethoscope,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BookingModal } from "@/components/BookingModal";

interface ScheduleEvent {
  id: string;
  date: string;
  title: string;
  time?: string;
}

export default function SchedulePage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [dayModal, setDayModal] = useState<{
    date: string;
    label: string;
    events: ScheduleEvent[];
    isPast: boolean;
  } | null>(null);

  const today = new Date();
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() === month;

  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  useEffect(() => {
    async function loadSurgeries() {
      setLoading(true);
      const timeMin = new Date(year, month, 1).toISOString();
      const timeMax = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
      const timestamp = Date.now();
      try {
        const res = await fetch(
          `/api/surgery-schedule?timeMin=${timeMin}&timeMax=${timeMax}&t=${timestamp}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (data.events) setEvents(data.events);
      } catch (err) {
        console.error("Failed to load surgeries", err);
      } finally {
        setLoading(false);
      }
    }
    loadSurgeries();
  }, [year, month]);

  // ── Monthly Clinical Summary Metrics ───────────────────────────────────────
  const summary = useMemo(() => {
    const uniqueSurgicalDates = new Set(events.map((e) => e.date));
    return {
      surgicalDaysCount: uniqueSurgicalDates.size,
      totalProcedures: events.length,
    };
  }, [events]);

  // ── Editorial Visual Emphasis by Surgery Volume (All Days Open to Book) ────
  const getSurgicalStyle = (count: number) => {
    if (count >= 3) {
      return {
        cellBg: "bg-[#FDF3F2] hover:bg-[#FCE8E6]/80",
        accentBorder: "border-l-[3px] border-l-[#A6535E]",
        pillBg: "bg-[#A6535E] text-white",
        subText: "text-[#94444F]",
      };
    }
    if (count === 2) {
      return {
        cellBg: "bg-[#FDF8F2] hover:bg-[#FAF0E4]",
        accentBorder: "border-l-[3px] border-l-[#C9865B]",
        pillBg: "bg-[#C9865B] text-white",
        subText: "text-[#9E623B]",
      };
    }
    return {
      cellBg: "bg-[#FDF8F8] hover:bg-[#FCEFEF]",
      accentBorder: "border-l-[3px] border-l-[#C87D87]",
      pillBg: "bg-[#C87D87] text-white",
      subText: "text-[#9E5660]",
    };
  };

  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const trailingBlanks = totalCells - (firstDay + daysInMonth);

  return (
    <>
      <Header onBookClick={() => setBookingOpen(true)} />
      <main className="min-h-screen bg-[#FAF8F5] pt-22 pb-12 sm:pt-26 sm:pb-16">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8E2D9] shadow-2xs mb-2.5">
              <Stethoscope className="w-3 h-3 text-[#C87D87]" />
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#706A63]">
                Live Clinic Activity
              </span>
            </div>
            <h1 className="font-serif font-light text-2xl sm:text-4xl text-[#1A1817] mb-2 leading-tight">
              Dr. Precious&apos;s Surgery Board
            </h1>
            <p className="text-xs sm:text-sm text-[#706A63] font-light max-w-lg mx-auto">
              A real-time look at scheduled surgeries at the clinic. All dates
              remain open for appointments—tap any day to view activity or book
              your visit.
            </p>
          </div>

          {/* Calendar Card */}
          <div className="bg-white rounded-3xl border border-[#E8E2D9] shadow-sm overflow-hidden">
            {/* Top Bar: Month Nav + Live Clinical Metrics */}
            <div className="px-4 sm:px-7 py-4 sm:py-5 border-b border-[#E8E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FDFCFB]">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1A1817]">
                    {monthName} {year}
                  </h2>
                  {!isCurrentMonth && (
                    <button
                      type="button"
                      onClick={() => setCurrentDate(new Date())}
                      className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#F0EBE5] hover:bg-[#FCE8E6] text-[#5C564F] hover:text-[#A65B66] transition-colors cursor-pointer"
                    >
                      Today
                    </button>
                  )}
                </div>

                {/* Mobile Month Arrows */}
                <div className="flex sm:hidden items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                    aria-label="Previous month"
                    className="w-8 h-8 rounded-full border border-[#E8E2D9] bg-white hover:bg-[#FCE8E6] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#706A63]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                    aria-label="Next month"
                    className="w-8 h-8 rounded-full border border-[#E8E2D9] bg-white hover:bg-[#FCE8E6] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 text-[#706A63]" />
                  </button>
                </div>
              </div>

              {/* Right Side: Monthly Surgical Snapshot + Desktop Arrows */}
              <div className="flex items-center justify-between sm:justify-end gap-4">
                {!loading && (
                  <div className="flex items-center gap-3 text-[11px] text-[#706A63] bg-[#F6F2EC] px-3 py-1.5 rounded-full border border-[#EAE3DA]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C87D87]" />
                      <strong className="font-semibold text-[#1A1817]">
                        {summary.surgicalDaysCount}
                      </strong>{" "}
                      {summary.surgicalDaysCount === 1
                        ? "Surgical Day"
                        : "Surgical Days"}
                    </span>
                    <span className="text-[#D4CBC0]">|</span>
                    <span>
                      <strong className="font-semibold text-[#1A1817]">
                        {summary.totalProcedures}
                      </strong>{" "}
                      {summary.totalProcedures === 1 ? "Case" : "Cases"}
                    </span>
                  </div>
                )}

                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                    aria-label="Previous month"
                    className="w-8 h-8 rounded-full border border-[#E8E2D9] bg-white hover:bg-[#FCE8E6] hover:border-[#C87D87] flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#706A63]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                    aria-label="Next month"
                    className="w-8 h-8 rounded-full border border-[#E8E2D9] bg-white hover:bg-[#FCE8E6] hover:border-[#C87D87] flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 text-[#706A63]" />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-2.5">
                <Loader2 className="w-5 h-5 animate-spin text-[#C87D87]" />
                <span className="text-[10px] font-mono tracking-widest uppercase text-[#706A63]">
                  Syncing Surgical Board
                </span>
              </div>
            ) : (
              <div>
                {/* Weekday Header */}
                <div className="grid grid-cols-7 border-b border-[#E8E2D9] bg-[#FAF8F5]">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (d) => (
                      <div
                        key={d}
                        className="py-2.5 text-center text-[10px] font-bold text-[#706A63] uppercase tracking-wider"
                      >
                        {d}
                      </div>
                    )
                  )}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7">
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div
                      key={`blank-start-${i}`}
                      className="min-h-[62px] sm:min-h-[88px] bg-[#FAF8F5]/65 border-b border-r border-[#F0EAE3]"
                    />
                  ))}

                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const cellIndex = firstDay + i;
                    const isLastCol = (cellIndex + 1) % 7 === 0;
                    const dateStr = `${year}-${String(month + 1).padStart(
                      2,
                      "0"
                    )}-${String(day).padStart(2, "0")}`;
                    const dayEvents = events.filter((e) => e.date === dateStr);
                    const cellDate = new Date(year, month, day);
                    const isToday =
                      today.toDateString() === cellDate.toDateString();
                    const isPast = cellDate < todayMidnight;
                    const hasEvents = dayEvents.length > 0;
                    const style = getSurgicalStyle(dayEvents.length);
                    const dayLabel = cellDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    });

                    return (
                      <div
                        key={day}
                        onClick={() =>
                          setDayModal({
                            date: dateStr,
                            label: dayLabel,
                            events: dayEvents,
                            isPast,
                          })
                        }
                        className={`relative min-h-[62px] sm:min-h-[88px] p-1.5 sm:p-2 border-b ${
                          isLastCol ? "" : "border-r"
                        } border-[#F0EAE3] flex flex-col justify-between transition-all cursor-pointer ${
                          hasEvents
                            ? `${style.cellBg} ${style.accentBorder}`
                            : isPast
                            ? "bg-[#FAF8F5]/45 hover:bg-[#FAF8F5]"
                            : "bg-white hover:bg-[#FAF8F5]"
                        } ${isPast ? "opacity-65" : ""}`}
                      >
                        {/* Top Row: Date Number + Desktop OR Tag */}
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[11px] font-semibold w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full ${
                              isToday
                                ? "bg-[#1A1817] text-white"
                                : hasEvents
                                ? "text-[#1A1817]"
                                : "text-[#6B655E]"
                            }`}
                          >
                            {day}
                          </span>

                          {hasEvents && (
                            <span
                              className={`hidden md:inline-block text-[8px] font-mono uppercase tracking-wider font-semibold ${style.subText}`}
                            >
                              OR Day
                            </span>
                          )}
                        </div>

                        {/* Bottom Highlight Badge for Scheduled Surgeries */}
                        {hasEvents && (
                          <>
                            {/* Mobile: Compact Badge */}
                            <div
                              className={`sm:hidden mt-1 rounded-md px-1 py-0.5 ${style.pillBg} flex items-center justify-center gap-0.5 shadow-2xs`}
                            >
                              <span className="text-[9px] font-bold leading-tight tabular-nums">
                                {dayEvents.length}
                              </span>
                              <span className="text-[7px] uppercase tracking-tighter opacity-90">
                                OR
                              </span>
                            </div>

                            {/* Tablet / Desktop: Editorial Pill */}
                            <div className="hidden sm:flex flex-col gap-0.5 mt-auto">
                              <div
                                className={`rounded-lg px-2 py-1 ${style.pillBg} flex items-center justify-between gap-1 shadow-2xs`}
                              >
                                <span className="text-[10px] font-semibold leading-none truncate">
                                  {dayEvents.length === 1
                                    ? "1 Surgery"
                                    : `${dayEvents.length} Surgeries`}
                                </span>
                                <span className="w-1.5 h-1.5 rounded-full bg-white/80 shrink-0" />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}

                  {Array.from({ length: trailingBlanks }).map((_, i) => {
                    const isLastCol =
                      (firstDay + daysInMonth + i + 1) % 7 === 0;
                    return (
                      <div
                        key={`blank-end-${i}`}
                        className={`min-h-[62px] sm:min-h-[88px] bg-[#FAF8F5]/65 border-b ${
                          isLastCol ? "" : "border-r"
                        } border-[#F0EAE3]`}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Legend + CTA Footer */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 px-4 sm:px-7 py-4 bg-[#FAF8F5] border-t border-[#E8E2D9]">
              <div className="flex items-center gap-x-4 gap-y-1.5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#C87D87]" />
                  <span className="text-[11px] text-[#5C564F] font-medium">
                    1 Surgery
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#C9865B]" />
                  <span className="text-[11px] text-[#5C564F] font-medium">
                    2 Surgeries
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#A6535E]" />
                  <span className="text-[11px] text-[#5C564F] font-medium">
                    3+ Active OR Day
                  </span>
                </div>
                <span className="text-[11px] text-[#8E8780]">
                  • All dates open for booking
                </span>
              </div>

              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C88F9A] hover:bg-[#C87D87] text-white text-xs font-semibold rounded-full transition-colors shadow-xs cursor-pointer shrink-0"
              >
                <Calendar className="w-3.5 h-3.5" />
                Request Appointment
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Transparency Day Detail Modal */}
      {dayModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          onClick={() => setDayModal(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl border border-[#E8E2D9] w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 bg-[#FAF8F5] border-b border-[#E8E2D9] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                    dayModal.events.length === 0
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-200/70"
                      : dayModal.events.length >= 3
                      ? "bg-[#A6535E] text-white"
                      : dayModal.events.length === 2
                      ? "bg-[#C9865B] text-white"
                      : "bg-[#C87D87] text-white"
                  }`}
                >
                  {dayModal.events.length === 0 ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Stethoscope className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="font-serif text-base font-medium text-[#1A1817]">
                    {dayModal.label}
                  </p>
                  <p className="text-[11px] text-[#706A63]">
                    {dayModal.events.length === 0
                      ? "Regular Clinic Hours • No Scheduled Surgeries"
                      : `${dayModal.events.length} Scheduled ${
                          dayModal.events.length === 1
                            ? "Surgery"
                            : "Surgeries"
                        } • Open for Consultations`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDayModal(null)}
                aria-label="Close modal"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#706A63] hover:bg-[#EDE7DF] cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Surgical Docket List */}
            {dayModal.events.length > 0 ? (
              <div className="p-4 sm:p-5 space-y-2.5 max-h-60 overflow-y-auto">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#8A8279] px-1">
                  <span>Scheduled Clinic Procedures</span>
                  <span>Status</span>
                </div>

                {dayModal.events.map((ev, idx) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D9] border-l-[3px] border-l-[#C87D87]"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="px-1.5 py-0.5 rounded-md bg-[#FCE8E6] text-[#A65B66] text-[10px] font-mono font-bold shrink-0 mt-0.5">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1A1817] leading-snug truncate">
                          {ev.title}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[10px] text-[#706A63] mt-0.5">
                          <Clock className="w-2.5 h-2.5 text-[#C87D87]" />
                          <span>{ev.time || "Scheduled OR Block"}</span>
                        </p>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full bg-white border border-[#E3DCD3] text-[9px] font-semibold uppercase tracking-wider text-[#706A63] shrink-0">
                      On Schedule
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 pt-5 pb-2 text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  <span>Open Clinic Schedule</span>
                </div>
              </div>
            )}

            {/* Modal Footer Transparency Note & Booking CTA */}
            <div className="px-5 pb-5 pt-2">
              <p className="text-[11px] text-[#706A63] text-center leading-relaxed mb-3.5">
                {dayModal.isPast
                  ? "This date has already passed. Select an upcoming date to request your appointment."
                  : dayModal.events.length === 0
                  ? "No surgeries are scheduled on this date. Regular consultations and aesthetic treatments are open."
                  : "We share our live surgery schedule for transparency—consultations and aesthetic visits can still be booked on this date."}
              </p>

              {!dayModal.isPast && (
                <button
                  type="button"
                  onClick={() => {
                    setDayModal(null);
                    setBookingOpen(true);
                  }}
                  className="w-full py-2.5 bg-[#C87D87] hover:bg-[#B8707A] text-white text-xs font-semibold rounded-full transition-colors cursor-pointer shadow-xs"
                >
                  Request Appointment for This Date
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </>
  );
}