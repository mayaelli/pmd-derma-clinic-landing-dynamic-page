"use client";

import { useState } from "react";
import { X, Calendar, Loader2, CheckCircle2, Sparkles } from "lucide-react";
import { AppointmentPicker } from "./AppointmentPicker";
import { format } from "date-fns";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({ isOpen, onClose }: BookingModalProps) {
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const [formData, setFormData] = useState({
    patientName: "",
    phone: "",
    email: "",
    doctor: "Dr. Precious Imam, MD, FPDS",
    service: "General Consultation",
    date: "",
    timeSlot: "10:00 AM",
    notes: "",
  });


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) setSubmitted(true);
    } catch (err) {
      console.error("Booking error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full sm:max-w-2xl max-h-[95vh] sm:max-h-[90vh] bg-[#FAF8F5] sm:rounded-3xl shadow-2xl border border-[#E8E2D9] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 sm:py-5 border-b border-[#E8E2D9] bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FCE8E6] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 text-[#C87D87]" />
            </div>
            <div>
              <h3 className="font-serif font-semibold text-base text-[#1A1817]">
                Request a Consultation
              </h3>
              <p className="text-[10px] text-[#706A63] font-light">Precious MD Dermatology Center</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-[#706A63] hover:text-[#1A1817] hover:bg-[#F7F4EF] transition-colors cursor-pointer" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-5 sm:p-7">
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-14 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#FCE8E6] flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-[#C87D87]" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-xl font-semibold text-[#1A1817]">Request Sent!</h4>
                  <p className="text-sm text-[#706A63] max-w-sm font-light">Our team will confirm your appointment via SMS and email shortly.</p>
                </div>
                <button onClick={() => setSubmitted(false)}
                  className="mt-2 px-5 py-2.5 border border-[#E8E2D9] text-[#706A63] hover:bg-[#F7F4EF] text-xs font-medium rounded-full transition-colors cursor-pointer">
                  ← Make Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#FCE8E6]/50 border border-[#E5BCA9]/40">
                  <Sparkles className="w-3.5 h-3.5 text-[#C87D87] shrink-0" />
                  <div>
                    <p className="text-[10px] font-medium text-[#C87D87] tracking-wide uppercase">Attending Physician</p>
                    <p className="text-sm font-serif font-semibold text-[#1A1817] leading-tight">Dr. Precious Imam, MD, FPDS</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-medium text-[#706A63] tracking-wide">Full Name <span className="text-[#C87D87]">*</span></label>
                    <input required type="text" placeholder="e.g. Maria Santos"
                      className="w-full text-[13px] px-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all placeholder:text-[#C8C3BC]"
                      value={formData.patientName} onChange={(e) => setFormData({ ...formData, patientName: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-medium text-[#706A63] tracking-wide">Phone Number <span className="text-[#C87D87]">*</span></label>
                    <input required type="tel" placeholder="0917XXXXXXX"
                      className="w-full text-[13px] px-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all placeholder:text-[#C8C3BC]"
                      value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-[#706A63] tracking-wide">Email Address <span className="text-[#C87D87]">*</span></label>
                  <input required type="email" placeholder="maria@example.com"
                    className="w-full text-[13px] px-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all placeholder:text-[#C8C3BC]"
                    value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-[#706A63] tracking-wide">Preferred Date & Time <span className="text-[#C87D87]">*</span></label>
                  <div className="rounded-xl border border-[#E8E2D9] bg-white overflow-hidden">
                    <AppointmentPicker
                      selectedDate={formData.date ? new Date(formData.date) : undefined}
                      selectedTime={formData.timeSlot}
                      onSelect={(date, time) => setFormData({ ...formData, date: format(date, "yyyy-MM-dd"), timeSlot: time })} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-[#706A63] tracking-wide">
                    Notes / Clinical Concerns <span className="text-[#B0AAA4] font-normal ml-1">(Optional)</span>
                  </label>
                  <textarea rows={3} placeholder="Describe any specific skin, hair, or nail concerns…"
                    className="w-full text-[13px] px-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all resize-none placeholder:text-[#C8C3BC]"
                    value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                </div>
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E8E2D9]">
                  <button type="submit" disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C87D87] hover:bg-[#b8707a] text-white text-xs font-semibold rounded-full shadow-sm shadow-[#C87D87]/20 transition-all cursor-pointer disabled:opacity-60">
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {submitting ? "Sending…" : "Submit Request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingModal;
