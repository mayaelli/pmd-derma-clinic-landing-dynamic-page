"use client";

import { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Phone,
  Mail,
} from "lucide-react";
import { AppointmentPicker } from "./AppointmentPicker";
import { format, parseISO } from "date-fns";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDate?: string; // Optional yyyy-MM-dd pre-fill (e.g., from SchedulePage)
  defaultService?: string;
}

const VISIT_TYPES = [
  "General Consultation",
  "Aesthetic & Laser",
  "Surgical Consultation",
  "Follow-Up Visit",
];

export function BookingModal({
  isOpen,
  onClose,
  defaultDate = "",
  defaultService = "General Consultation",
}: BookingModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    patientName: "",
    phone: "",
    email: "",
    doctor: "Dr. Precious Imam, MD, FPDS",
    service: defaultService,
    date: defaultDate,
    timeSlot: "10:00 AM",
    notes: "",
  });

  // Sync optional pre-filled date/service when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setFormData((prev) => ({
      ...prev,
      date: defaultDate || prev.date,
      service: defaultService || prev.service,
    }));
  }, [isOpen, defaultDate, defaultService]);

  // Close on Escape key & lock background scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, submitting, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.date) {
      setErrorMsg("Please select your preferred appointment date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          data?.error || "Unable to submit request. Please try again."
        );
      }

      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setErrorMsg(null);
    setFormData({
      patientName: "",
      phone: "",
      email: "",
      doctor: "Dr. Precious Imam, MD, FPDS",
      service: "General Consultation",
      date: "",
      timeSlot: "10:00 AM",
      notes: "",
    });
  };

  if (!isOpen) return null;

  const formattedSelectedDate = formData.date
    ? format(parseISO(formData.date), "EEE, MMM d, yyyy")
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-xs"
      onClick={() => !submitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-xl max-h-[92vh] sm:max-h-[90vh] bg-[#FAF8F5] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E8E2D9] flex flex-col overflow-hidden"
      >
        {/* Mobile Drag Handle Indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white">
          <div className="w-9 h-1 rounded-full bg-[#E3DCD3]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-3.5 sm:py-4 border-b border-[#E8E2D9] bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#FCE8E6] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 text-[#C87D87]" />
            </div>
            <div>
              <h3
                id="booking-modal-title"
                className="font-serif font-medium text-base sm:text-lg text-[#1A1817] leading-tight"
              >
                Request an Appointment
              </h3>
              <p className="text-[11px] text-[#706A63] font-light">
                {formData.doctor}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-8 h-8 flex items-center justify-center rounded-full text-[#706A63] hover:text-[#1A1817] hover:bg-[#F0EBE5] transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {submitted ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#FCE8E6] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-[#C87D87]" />
            </div>

            <div className="space-y-1.5">
              <h4 className="font-serif text-xl sm:text-2xl font-normal text-[#1A1817]">
                Appointment Request Sent
              </h4>
              <p className="text-xs sm:text-sm text-[#706A63] max-w-sm font-light leading-relaxed">
                Thank you,{" "}
                <span className="font-medium text-[#1A1817]">
                  {formData.patientName}
                </span>
                . Our clinic staff will confirm your slot via SMS or email
                shortly.
              </p>
            </div>

            {/* Compact Confirmation Receipt */}
            <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E8E2D9] p-4 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8E8780]">Visit Type</span>
                <span className="font-medium text-[#1A1817]">
                  {formData.service}
                </span>
              </div>
              {formattedSelectedDate && (
                <div className="flex items-center justify-between">
                  <span className="text-[#8E8780]">Preferred Schedule</span>
                  <span className="font-medium text-[#1A1817]">
                    {formattedSelectedDate} • {formData.timeSlot}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[#8E8780]">Contact</span>
                <span className="font-medium text-[#1A1817]">
                  {formData.phone}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-[#E3DCD3] bg-white text-[#5C564F] hover:bg-[#F0EBE5] text-xs font-medium rounded-full transition-colors cursor-pointer"
              >
                Book Another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 bg-[#1A1817] hover:bg-[#C87D87] text-white text-xs font-semibold rounded-full transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {/* Scrollable Fields */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4 sm:py-5 space-y-4">
              {errorMsg && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200/80 text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Consultation / Visit Type Pills */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-[#5C564F] tracking-wide">
                  Type of Visit <span className="text-[#C87D87]">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {VISIT_TYPES.map((type) => {
                    const active = formData.service === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, service: type })
                        }
                        className={`px-3 py-2 rounded-xl text-[11px] font-medium text-left transition-all cursor-pointer border ${
                          active
                            ? "bg-[#FCE8E6] border-[#C87D87] text-[#8F4752] shadow-2xs"
                            : "bg-white border-[#E8E2D9] text-[#5C564F] hover:border-[#C87D87]/50"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Patient Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-[#5C564F] tracking-wide">
                    Full Name <span className="text-[#C87D87]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-[#A8A199] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      required
                      type="text"
                      placeholder="e.g. Maria Santos"
                      className="w-full text-[13px] pl-9 pr-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all placeholder:text-[#C8C3BC]"
                      value={formData.patientName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          patientName: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-[#5C564F] tracking-wide">
                    Mobile Number <span className="text-[#C87D87]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#A8A199] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      placeholder="0917 000 0000"
                      className="w-full text-[13px] pl-9 pr-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all placeholder:text-[#C8C3BC]"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-[#5C564F] tracking-wide">
                  Email Address <span className="text-[#C87D87]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-[#A8A199] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    required
                    type="email"
                    placeholder="maria@example.com"
                    className="w-full text-[13px] pl-9 pr-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all placeholder:text-[#C8C3BC]"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Date & Time Picker */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-medium text-[#5C564F] tracking-wide">
                    Preferred Date &amp; Time{" "}
                    <span className="text-[#C87D87]">*</span>
                  </label>
                  {formattedSelectedDate && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#A65B66] bg-[#FCE8E6] px-2 py-0.5 rounded-full">
                      <Clock className="w-2.5 h-2.5" />
                      {formattedSelectedDate} • {formData.timeSlot}
                    </span>
                  )}
                </div>

                <div className="rounded-2xl border border-[#E8E2D9] bg-white overflow-hidden">
                  <AppointmentPicker
                    selectedDate={
                      formData.date ? parseISO(formData.date) : undefined
                    }
                    selectedTime={formData.timeSlot}
                    onSelect={(date, time) => {
                      setErrorMsg(null);
                      setFormData({
                        ...formData,
                        date: format(date, "yyyy-MM-dd"),
                        timeSlot: time,
                      });
                    }}
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-[#5C564F] tracking-wide">
                  Skin Concerns or Notes{" "}
                  <span className="text-[#A8A199] font-normal ml-1">
                    (Optional)
                  </span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Briefly share your skin, hair, or aesthetic concerns…"
                  className="w-full text-[13px] px-3.5 py-2.5 rounded-xl border border-[#E8E2D9] bg-white text-[#1A1817] focus:outline-none focus:border-[#C87D87] focus:ring-2 focus:ring-[#C87D87]/10 transition-all resize-none placeholder:text-[#C8C3BC]"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-[#E8E2D9] bg-white flex items-center justify-between gap-3 shrink-0">
              <p className="text-[10px] text-[#8E8780] leading-snug max-w-[190px] sm:max-w-xs">
                Subject to clinic confirmation via SMS/call.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#C87D87] hover:bg-[#B8707A] text-white text-xs font-semibold rounded-full shadow-sm shadow-[#C87D87]/20 transition-all cursor-pointer disabled:opacity-60 shrink-0"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {submitting ? "Sending…" : "Submit Request"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default BookingModal;