"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Loader2, Calendar, AlertCircle, X } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BookingModal } from "@/components/BookingModal";

export default function SchedulePage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dayModal, setDayModal] = useState<{ date: string; label: string; events: any[] } | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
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
          `/api/calendar?timeMin=${timeMin}&timeMax=${timeMax}&t=${timestamp}`,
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

  const busyColor = (count: number) => {
    if (count >= 3) return { bg: "bg-red-100", text: "text-red-600", dot: "bg-red-400" };
    if (count === 2) return { bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-400" };
    return { bg: "bg-[#FCE8E6]", text: "text-[#A65B66]", dot: "bg-[#C87D87]" };
  };

  return (
    <>
      <Header onBookClick={() => setBookingOpen(true)} />
      <main className="min-h-screen bg-[#FAF8F5] pt-24 pb-20">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Page Header */}
          <div className="text-center mb-10">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C87D87] mb-3">Live Surgery Schedule</p>
            <h1 className="font-serif font-light text-3xl sm:text-4xl text-[#1A1817] mb-3">
              Dr. Precious&apos;s Surgery Board
            </h1>
            <p className="text-sm text-[#706A63] font-light max-w-md mx-auto">
              Check availability before requesting your appointment.
            </p>
          </div>

          {/* Calendar Card */}
          <div className="bg-white rounded-3xl border border-[#E8E2D9] shadow-sm overflow-hidden">
            <div className="px-5 sm:px-7 py-5 border-b border-[#E8E2D9] flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#1A1817]">{monthName} {year}</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                  className="w-8 h-8 rounded-full border border-[#E8E2D9] bg-white hover:bg-[#FCE8E6] hover:border-[#C87D87] flex items-center justify-center transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-[#706A63]" />
                </button>
                <button
                  onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                  className="w-8 h-8 rounded-full border border-[#E8E2D9] bg-white hover:bg-[#FCE8E6] hover:border-[#C87D87] flex items-center justify-center transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-[#706A63]" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-6 h-6 animate-spin text-[#C87D87]" />
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-7 border-b border-[#E8E2D9]">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d} className="py-2 text-center text-[10px] font-bold text-[#706A63] uppercase tracking-wider">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`blank-${i}`} className="min-h-[64px] sm:min-h-[80px] bg-[#FDFCFA] border-b border-r border-[#F2ECE8]" />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const dayEvents = events.filter((e) => e.date === dateStr);
                    const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
                    const hasEvents = dayEvents.length > 0;
                    const colors = busyColor(dayEvents.length);
                    const dayLabel = new Date(year, month, day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

                    return (
                      <div
                        key={day}
                        onClick={() => hasEvents && setDayModal({ date: dateStr, label: dayLabel, events: dayEvents })}
                        className={`min-h-[64px] sm:min-h-[80px] p-1.5 border-b border-r border-[#F2ECE8] flex flex-col bg-white transition-colors ${
                          hasEvents ? "cursor-pointer hover:bg-[#FFF5F5]" : "hover:bg-[#FDFCFA]"
                        }`}
                      >
                        <span className={`text-[11px] font-semibold self-start mb-1 w-5 h-5 flex items-center justify-center rounded-full ${
                          isToday ? "bg-[#C87D87] text-white" : "text-[#4A4440]"
                        }`}>
                          {day}
                        </span>
                        {hasEvents && (
                          <div className={`mt-auto rounded-lg px-1.5 py-1 ${colors.bg} flex items-center gap-1 flex-wrap`}>
                            {dayEvents.slice(0, 3).map((_, idx) => (
                              <div key={idx} className={`w-1.5 h-1.5 rounded-full shrink-0 ${colors.dot}`} />
                            ))}
                            {dayEvents.length > 3 && (
                              <span className={`text-[8px] font-bold ${colors.text}`}>+{dayEvents.length - 3}</span>
                            )}
                            <span className={`text-[8px] sm:text-[9px] font-semibold leading-none ${colors.text} whitespace-nowrap`}>
                              {dayEvents.length === 1 ? "1 surgery" : `${dayEvents.length} surgeries`}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Legend + CTA */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 sm:px-7 py-4 border-t border-[#E8E2D9]">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#C87D87]" />
                  <span className="text-[11px] text-[#706A63]">1 surgery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="text-[11px] text-[#706A63]">2 surgeries</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span className="text-[11px] text-[#706A63]">3+ — very busy</span>
                </div>
                <span className="text-[11px] text-[#706A63] italic">Tap a day to see details</span>
              </div>
              <button
                onClick={() => setBookingOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C87D87] hover:bg-[#b8707a] text-white text-xs font-semibold rounded-full transition-all shadow-sm cursor-pointer shrink-0"
              >
                <Calendar className="w-3.5 h-3.5" />
                Request Appointment
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Day detail modal */}
      {dayModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setDayModal(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-[#E8E2D9] w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8E2D9]">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  dayModal.events.length >= 3 ? "bg-red-100" : dayModal.events.length === 2 ? "bg-amber-100" : "bg-[#FCE8E6]"
                }`}>
                  <AlertCircle className={`w-4 h-4 ${
                    dayModal.events.length >= 3 ? "text-red-500" : dayModal.events.length === 2 ? "text-amber-500" : "text-[#C87D87]"
                  }`} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#1A1817]">{dayModal.label}</p>
                  <p className="text-[10px] text-[#706A63]">
                    {dayModal.events.length === 1 ? "1 surgery scheduled" : `${dayModal.events.length} surgeries scheduled`}
                    {dayModal.events.length >= 3 && " — Very Busy"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDayModal(null)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#706A63] hover:bg-[#F7F4EF] cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
              {dayModal.events.map((ev, idx) => (
                <div key={ev.id} className="flex items-start gap-3 p-3 rounded-xl bg-[#FFF5F5] border border-[#FCE8E6]">
                  <span className="w-5 h-5 rounded-full bg-[#C87D87] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#1A1817] leading-snug">{ev.title}</p>
                    {ev.time && <p className="text-[10px] text-[#706A63] mt-0.5">{ev.time}</p>}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 pb-4 pt-2">
              <p className="text-[11px] text-[#706A63] text-center mb-3">
                {dayModal.events.length <= 2
                  ? "This day has some surgeries but slots may still be available. Feel free to book!"
                  : "This day is quite packed. We recommend choosing a different date for a smoother experience."}
              </p>
              <button
                onClick={() => { setDayModal(null); setBookingOpen(true); }}
                className="w-full py-2.5 bg-[#C87D87] hover:bg-[#b8707a] text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Book a Different Date
              </button>
            </div>
          </div>
        </div>
      )}

      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </>
  );
}
