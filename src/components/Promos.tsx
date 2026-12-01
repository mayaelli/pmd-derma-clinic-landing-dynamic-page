"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Tag,
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import type { PromoCampaign } from "@/lib/getPromos";

interface PromosProps {
  promos?: PromoCampaign[];
  onBookClick?: () => void;
}

const formatPrice = (priceStr?: string) => {
  if (!priceStr) return "";
  const cleaned = priceStr.replace(/[^0-9.]/g, "");
  const num = parseFloat(cleaned);
  if (isNaN(num)) return priceStr;
  return `₱${num.toLocaleString("en-PH")}`;
};

export function Promos({ promos = [], onBookClick }: PromosProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // ── Date & Expiration Logic ──────────────────────────────────────────────
  const processedPromos = useMemo(() => {
    const now = new Date();

    return promos
      .map((promo) => {
        let isExpired = false;
        let isExpiringSoon = false;

        if (promo.validUntil) {
          const expiryDate = new Date(promo.validUntil);
          isExpired = expiryDate < now;
          const diffDays = Math.ceil(
            (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
          );
          isExpiringSoon = diffDays > 0 && diffDays <= 5;
        }

        return {
          ...promo,
          isExpired,
          isExpiringSoon,
        };
      })
      .sort((a, b) => Number(a.isExpired) - Number(b.isExpired));
  }, [promos]);

  const activePromos = useMemo(
    () => processedPromos.filter((p) => !p.isExpired),
    [processedPromos]
  );

  const hasData = activePromos.length > 0;
  const currentPromo = activePromos[activeIndex] || activePromos[0];

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % activePromos.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + activePromos.length) % activePromos.length);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lightboxImage) {
        setLightboxImage(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImage]);

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 20 : -20,
      opacity: 0,
      scale: 0.98,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.35, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] },
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -20 : 20,
      opacity: 0,
      scale: 0.98,
      transition: { duration: 0.2, ease: [0.42, 0, 1, 1] as [number, number, number, number] },
    }),
  };

  return (
    <section
      id="promos"
      className="scroll-mt-20 bg-[#FAF8F5] py-10 sm:py-12 md:py-16 lg:py-20 border-b border-[#E8E2D9] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-8 lg:px-8">
        {!hasData ? (
          <div className="py-16 flex flex-col items-center justify-center text-center gap-3 bg-white rounded-3xl border border-[#E8E2D9] shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#F7F4EF] border border-[#E3DCD3] flex items-center justify-center">
              <Tag className="w-5 h-5 text-[#C87D87]" />
            </div>
            <p className="font-serif text-base font-bold text-[#1A1817]">No Active Promos</p>
            <p className="font-sans text-xs text-[#706A63] max-w-xs">
              There are no ongoing promotions at the moment. Please check back soon for exclusive deals.
            </p>
          </div>
        ) : (
          /* ── Responsive Layout: Mobile-first, 2-column on desktop ───────────────────────────────── */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 lg:max-h-[85vh] lg:min-h-[420px]">

            {/* COLUMN 1: Title, Dynamic Inclusions List, CTA & Navigation - ORDER 2 on mobile, 1 on desktop */}
            <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-between space-y-5 sm:space-y-6 py-1">
              <div className="space-y-4 sm:space-y-5">
                {/* Badge - visible on desktop, hidden on mobile (shows on image instead) */}
                <div className="hidden lg:inline-flex items-center gap-2 bg-white border border-[#E8E2D9] text-[#1A1817] px-3.5 py-1 rounded-full text-xs font-semibold shadow-2xs">
                  <Tag className="w-3.5 h-3.5 text-[#C87D87]" />
                  <span>Exclusive Clinical Package</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPromo.id + "-title"}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3"
                  >
                    <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-normal text-[#1A1817] tracking-tight leading-snug">
                      {currentPromo.title}
                    </h2>

                    {currentPromo.subtitle && (
                      <p className="font-sans text-xs sm:text-sm text-[#706A63] leading-relaxed">
                        {currentPromo.subtitle}
                      </p>
                    )}

                    {/* Redesigned Item Listing */}
                    {currentPromo.items.length > 0 && (
                      <div className="mt-4 space-y-2 max-h-[280px] sm:max-h-[320px] lg:max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-[#E8E2D9]">
                        {currentPromo.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="group flex items-center justify-between p-3 rounded-2xl bg-white border border-[#E8E2D9] hover:border-[#C87D87]/50 hover:shadow-xs transition-all gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <CheckCircle2 className="w-4 h-4 text-[#C87D87] shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#2C2825] truncate group-hover:text-[#C87D87] transition-colors">
                                  {item.name}
                                </p>
                                {item.sessions && (
                                  <span className="text-[10px] text-[#8C857B] font-mono block">
                                    {item.sessions}
                                  </span>
                                )}
                              </div>
                            </div>

                            {item.price && (
                              <div className="text-right shrink-0">
                                <span className="font-serif text-xs font-bold text-[#A65B66] block">
                                  {formatPrice(item.price)}
                                </span>
                                {item.originalPrice && (
                                  <span className="text-[10px] text-[#A69E95] line-through block">
                                    {formatPrice(item.originalPrice)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="space-y-4 pt-2 relative z-10">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Book button clicked!');
                    onBookClick?.();
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-[#C87D87] hover:bg-[#b8707a] text-white text-sm font-semibold px-6 py-3.5 rounded-full shadow-md shadow-[#C87D87]/20 transition-all cursor-pointer active:scale-95 group w-full"
                >
                  <span>Book This Package</span>
                  <ArrowUpRight className="w-4 h-4 text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>

                {/* Bottom Navigation & Pagination Controls */}
                {activePromos.length > 1 && (
                  <div className="space-y-2">
                    <p className="text-xs text-[#706A63] font-sans leading-snug">
                      Explore available offers or toggle through active promos.
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-[#E8E2D9]">
                      <span className="text-xs font-mono text-[#8C857B] font-semibold">
                        0{activeIndex + 1} / 0{activePromos.length}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handlePrev}
                          className="w-10 h-10 rounded-full bg-white border border-[#E8E2D9] flex items-center justify-center text-[#1A1817] hover:bg-[#C87D87] hover:text-white hover:border-[#C87D87] transition-all cursor-pointer shadow-2xs active:scale-95"
                          aria-label="Previous promo"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleNext}
                          className="w-10 h-10 rounded-full bg-white border border-[#E8E2D9] flex items-center justify-center text-[#1A1817] hover:bg-[#C87D87] hover:text-white hover:border-[#C87D87] transition-all cursor-pointer shadow-2xs active:scale-95"
                          aria-label="Next promo"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 2: Featured Media Poster Card - ORDER 1 on mobile (top), 2 on desktop */}
            <div className="order-1 lg:order-2 lg:col-span-7 relative mb-6 lg:mb-0">
              {/* Badge - ONLY on mobile/tablet, positioned ABOVE image */}
              <div className="lg:hidden mb-3 inline-flex items-center gap-2 bg-white border border-[#E8E2D9] text-[#1A1817] px-3.5 py-1 rounded-full text-xs font-semibold shadow-2xs">
                <Tag className="w-3.5 h-3.5 text-[#C87D87]" />
                <span>Exclusive Clinical Package</span>
              </div>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentPromo.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="relative h-full min-h-[320px] sm:min-h-[380px] md:min-h-[420px] rounded-3xl overflow-hidden border border-[#E8E2D9] group shadow-xs bg-[#F7F4EF] p-5"
                >
                  <Image
                    src={currentPromo.pubmatImage || "/precious-md-promo.jpg"}
                    alt={currentPromo.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 700px"
                    className="object-contain transition-transform duration-700 group-hover:scale-105"
                    priority
                  />

                  {/* Top Badges - only Featured and Validity on mobile */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="bg-white/90 backdrop-blur-md text-[#1A1817] text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
                      {currentPromo.badge || "Featured Deal"}
                    </span>

                    {currentPromo.validity && (
                      <span className="flex items-center gap-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-mono px-2.5 py-1 rounded-full border border-white/20">
                        <Clock className="w-3 h-3 text-[#E8A0A8]" />
                        {currentPromo.validity}
                      </span>
                    )}
                  </div>

                  {/* Expand button - visible on all breakpoints, positioned at bottom-right */}
                  <button
                    onClick={() =>
                      setLightboxImage(currentPromo.pubmatImage || "/precious-md-promo.jpg")
                    }
                    className="absolute bottom-5 right-5 z-10 w-11 h-11 rounded-full bg-black/40 hover:bg-white text-white hover:text-[#1A1817] border border-white/40 backdrop-blur-md flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer"
                    aria-label="Expand image"
                  >
                    <ArrowUpRight className="w-5 h-5" />
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        )}
      </div>

      {/* ── Lightbox Modal ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95"
            onClick={() => setLightboxImage(null)}
          >
            {/* Close button - fixed position */}
            <button
              onClick={() => setLightboxImage(null)}
              className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-[#1A1817] shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
              aria-label="Close poster"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image container - optimized for portrait posters */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full flex items-center justify-center p-4 sm:p-8 md:p-12"
            >
              {/* Actual image wrapper with max constraints */}
              <div className="relative w-full h-full max-w-xl max-h-full">
                <Image
                  src={lightboxImage}
                  alt="Promo Poster"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 600px, 800px"
                  className="object-contain"
                  priority
                  quality={100}
                  style={{
                    filter: 'drop-shadow(0 25px 50px rgba(0, 0, 0, 0.5))'
                  }}
                />
              </div>
            </motion.div>

            {/* Tap hint - bottom center */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md text-white text-xs font-medium px-4 py-2.5 rounded-full border border-white/20 pointer-events-none"
            >
              Tap anywhere to close
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}