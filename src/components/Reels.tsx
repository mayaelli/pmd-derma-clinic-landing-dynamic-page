"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Film,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Reel } from "@/lib/reels";

interface ReelsProps {
  reels?: Reel[];
}

const SMOOTH_EASE = [0.25, 1, 0.5, 1] as const;

export function Reels({ reels = [] }: ReelsProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const activeVideoRef = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const connectedVideoRef = useRef<HTMLVideoElement | null>(null);
  const intendedMutedRef = useRef(false);
  const volumeRef = useRef(1);
  const volumeControlRef = useRef<HTMLDivElement>(null);

  const hasData = reels.length > 0;
  const total = reels.length;
  const safeIndex = activeIndex < total ? activeIndex : 0;
  const activeReel = hasData ? reels[safeIndex] : null;

  // ── Real-time Web Audio decibel leveling across quiet & loud reels ───────
  const ensureAudioLeveler = (vid: HTMLVideoElement) => {
    if (connectedVideoRef.current === vid) {
      if (audioCtxRef.current?.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;

      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      const source = ctx.createMediaElementSource(vid);

      const preGain = ctx.createGain();
      preGain.gain.value = 1.4;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -24;
      compressor.knee.value = 18;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.22;

      source.connect(preGain);
      preGain.connect(compressor);
      compressor.connect(ctx.destination);

      connectedVideoRef.current = vid;
    } catch {
      // Native <video> audio still plays cleanly if browser restricts Web Audio
    }
  };

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  // ── Close volume slider when clicking outside ────────────────────────────
  useEffect(() => {
    if (!showVolumeSlider) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        volumeControlRef.current &&
        !volumeControlRef.current.contains(e.target as Node)
      ) {
        setShowVolumeSlider(false);
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [showVolumeSlider]);

  useEffect(() => {
    const vid = activeVideoRef.current;
    if (!vid || !activeReel) return;

    setShowVolumeSlider(false);
    vid.defaultMuted = intendedMutedRef.current;
    vid.muted = intendedMutedRef.current;
    vid.volume = volumeRef.current;

    if (hasInteracted) {
      ensureAudioLeveler(vid);
      vid
        .play()
        .then(() => {
          vid.muted = intendedMutedRef.current;
          vid.volume = volumeRef.current;
          setIsPlaying(true);
        })
        .catch(() => {
          vid.muted = true;
          intendedMutedRef.current = true;
          setIsMuted(true);
          vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        });
    } else {
      setIsPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIndex, activeReel?.id]);

  const selectReel = (idx: number) => {
    if (idx === safeIndex) {
      togglePlay();
      return;
    }
    intendedMutedRef.current = false;
    setIsMuted(false);
    setHasInteracted(true);
    setActiveIndex(idx);
  };

  const goPrev = () => selectReel((safeIndex - 1 + total) % total);
  const goNext = () => selectReel((safeIndex + 1) % total);

  const togglePlay = () => {
    const vid = activeVideoRef.current;
    if (!vid) return;
    setHasInteracted(true);

    if (vid.paused) {
      intendedMutedRef.current = false;
      const restoredVol = volumeRef.current > 0 ? volumeRef.current : 0.8;
      volumeRef.current = restoredVol;
      setVolume(restoredVol);
      vid.defaultMuted = false;
      vid.muted = false;
      vid.volume = restoredVol;
      setIsMuted(false);
      ensureAudioLeveler(vid);

      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      setShowVolumeSlider(false);
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleVolumeButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = activeVideoRef.current;
    if (!vid) return;

    // If currently muted, unmute immediately and open slider
    if (vid.muted || volumeRef.current === 0) {
      const nextVol = volumeRef.current > 0 ? volumeRef.current : 0.8;
      volumeRef.current = nextVol;
      vid.defaultMuted = false;
      vid.muted = false;
      vid.volume = nextVol;
      intendedMutedRef.current = false;
      setVolume(nextVol);
      setIsMuted(false);
      setShowVolumeSlider(true);
      return;
    }

    setShowVolumeSlider((prev) => !prev);
  };

  const handleVolumeChange = (nextVol: number) => {
    const clamped = Math.min(1, Math.max(0, nextVol));
    volumeRef.current = clamped;
    setVolume(clamped);

    const muted = clamped === 0;
    intendedMutedRef.current = muted;
    setIsMuted(muted);

    const vid = activeVideoRef.current;
    if (vid) {
      vid.defaultMuted = muted;
      vid.muted = muted;
      vid.volume = clamped;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (showVolumeSlider) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || total <= 1 || showVolumeSlider) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const effectiveVolume = isMuted ? 0 : volume;

  return (
    <section
      id="reels"
      className="scroll-mt-20 bg-[#F0EBE5] py-8 sm:py-10 md:py-12 border-b border-[#E8E2D9] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10">
        {!hasData || !activeReel ? (
          <div className="py-10 flex flex-col items-center justify-center text-center gap-3 rounded-3xl border border-[#E3DCD3]">
            <div className="w-11 h-11 rounded-2xl bg-[#FAF8F5] border border-[#E3DCD3] flex items-center justify-center">
              <Film className="w-5 h-5 text-[#C87D87]" />
            </div>
            <p className="font-serif text-base font-normal text-[#1A1817]">
              No Reels Yet
            </p>
            <p className="text-xs text-[#706A63] max-w-xs">
              Video reels will appear here once published by the clinic.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,360px)_1fr] gap-5 lg:gap-10 items-center">
            {/* LEFT / TOP: Clean Editorial Copy */}
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left justify-center space-y-2 sm:space-y-3">
              <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 text-[#A6626A] text-[10px] font-mono tracking-widest uppercase">
                  <Film className="w-3 h-3 text-[#C87D87]" />
                  <span>Clinic Reels</span>
                </span>

                {activeReel.category && (
                  <>
                    <span className="text-[#C87D87]/50 text-xs">•</span>
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#C87D87]/15 text-[#A6626A] text-[11px] font-medium border border-[#C87D87]/25">
                      {activeReel.category}
                    </span>
                  </>
                )}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeReel.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.26, ease: SMOOTH_EASE }}
                  className="flex flex-col items-center lg:items-start space-y-1.5 sm:space-y-2"
                >
                  <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1A1817] leading-[1.15] tracking-tight max-w-xs sm:max-w-md">
                    {activeReel.title}
                  </h2>

                  {activeReel.description && (
                    <p className="font-sans text-xs sm:text-sm text-[#5C564F] leading-relaxed max-w-xs sm:max-w-sm">
                      {activeReel.description}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* RIGHT / BOTTOM: Centered 9:16 Card with Side Chevrons on Mobile, Expanding Strip on Desktop */}
            <div
              className="flex flex-col items-center lg:items-stretch"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="relative flex items-center lg:items-end justify-center lg:justify-start gap-2 sm:gap-4 w-full">
                {/* Mobile Left Chevron in Margin */}
                {total > 1 && (
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous reel"
                    className="flex lg:hidden items-center justify-center p-2 text-[#8A8279] hover:text-[#A6626A] active:scale-90 transition-all cursor-pointer shrink-0"
                  >
                    <ChevronLeft className="w-6 h-6 stroke-[1.5]" />
                  </button>
                )}

                {reels.map((reel, idx) => {
                  const isActive = idx === safeIndex;

                  return (
                    <motion.div
                      key={reel.id}
                      layout
                      transition={{ duration: 0.42, ease: SMOOTH_EASE }}
                      onClick={() => selectReel(idx)}
                      className={`relative shrink-0 rounded-2xl overflow-hidden bg-[#2C2825] cursor-pointer select-none ${
                        isActive
                          ? "block w-[235px] sm:w-[265px] lg:w-[255px] aspect-[9/16] shadow-[0_16px_36px_-12px_rgba(26,24,23,0.28)] ring-1 ring-[#1A1817]/10"
                          : "hidden lg:block lg:w-[175px] aspect-[9/16] opacity-80 hover:opacity-100 shadow-sm transition-opacity duration-200"
                      }`}
                    >
                      {/* Duration Pill Top-Right Inside Video Card */}
                      {reel.duration && (
                        <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-xs text-white text-[10px] font-mono">
                          {reel.duration}
                        </span>
                      )}

                      {isActive ? (
                        <>
                          <video
                            key={reel.videoUrl}
                            ref={activeVideoRef}
                            src={reel.videoUrl}
                            crossOrigin="anonymous"
                            className="w-full h-full object-cover"
                            playsInline
                            preload="metadata"
                            muted={isMuted}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            onEnded={() => {
                              if (total > 1) goNext();
                              else setIsPlaying(false);
                            }}
                          />

                          {/* Single Clean Play Button When Paused */}
                          {!isPlaying && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/15 hover:bg-black/25 transition-colors">
                              <div className="w-13 h-13 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-md">
                                <Play className="w-5 h-5 text-[#A6626A] fill-[#A6626A] ml-0.5" />
                              </div>
                            </div>
                          )}

                          {/* Bottom Controls Appear Only While Playing */}
                          {isPlaying && (
                            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent p-3 flex items-end justify-between">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  togglePlay();
                                }}
                                aria-label="Pause video"
                                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                              >
                                <Pause className="w-3.5 h-3.5 fill-white" />
                              </button>

                              {/* Volume Button + Pop-Up Vertical Slider */}
                              <div
                                ref={volumeControlRef}
                                onClick={(e) => e.stopPropagation()}
                                onTouchStart={(e) => e.stopPropagation()}
                                onTouchEnd={(e) => e.stopPropagation()}
                                className="relative flex flex-col items-center"
                              >
                                <AnimatePresence>
                                  {showVolumeSlider && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 6, scale: 0.94 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      exit={{ opacity: 0, y: 6, scale: 0.94 }}
                                      transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                                      className="mb-2 py-2.5 px-2 rounded-full bg-black/65 backdrop-blur-md border border-white/15 flex flex-col items-center gap-1.5 shadow-lg"
                                    >
                                      <span className="text-[9px] font-mono text-white/85 tabular-nums leading-none">
                                        {Math.round(effectiveVolume * 100)}
                                      </span>

                                      {/* Vertical Track + Draggable Thumb */}
                                      <div className="relative w-5 h-20 flex items-center justify-center">
                                        <div className="w-1 h-full rounded-full bg-white/25 overflow-hidden flex flex-col justify-end">
                                          <div
                                            className="w-full bg-[#E8A3AC] rounded-full"
                                            style={{
                                              height: `${effectiveVolume * 100}%`,
                                            }}
                                          />
                                        </div>

                                        {/* Visual Thumb */}
                                        <div
                                          className="pointer-events-none absolute w-3 h-3 rounded-full bg-white shadow-sm"
                                          style={{
                                            bottom: `calc(${effectiveVolume * 100}% - 6px)`,
                                          }}
                                        />

                                        {/* Native Accessible Range Overlay */}
                                        <input
                                          type="range"
                                          min={0}
                                          max={1}
                                          step={0.02}
                                          value={effectiveVolume}
                                          onChange={(e) =>
                                            handleVolumeChange(parseFloat(e.target.value))
                                          }
                                          aria-label="Adjust reel volume"
                                          className="absolute w-20 h-5 -rotate-90 opacity-0 cursor-pointer touch-none"
                                        />
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>

                                <button
                                  type="button"
                                  onClick={handleVolumeButtonClick}
                                  aria-label="Volume control"
                                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer ${
                                    showVolumeSlider
                                      ? "bg-white/35 ring-1 ring-white/40"
                                      : "bg-white/20 hover:bg-white/30"
                                  }`}
                                >
                                  {effectiveVolume === 0 ? (
                                    <VolumeX className="w-3.5 h-3.5" />
                                  ) : effectiveVolume < 0.5 ? (
                                    <Volume1 className="w-3.5 h-3.5" />
                                  ) : (
                                    <Volume2 className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <video
                            src={reel.videoUrl}
                            className="w-full h-full object-cover"
                            muted
                            playsInline
                            preload="metadata"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-9 h-9 rounded-full bg-white/25 backdrop-blur-sm border border-white/40 flex items-center justify-center text-white">
                              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                            </div>
                          </div>
                        </>
                      )}
                    </motion.div>
                  );
                })}

                {/* Mobile Right Chevron in Margin */}
                {total > 1 && (
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next reel"
                    className="flex lg:hidden items-center justify-center p-2 text-[#8A8279] hover:text-[#A6626A] active:scale-90 transition-all cursor-pointer shrink-0"
                  >
                    <ChevronRight className="w-6 h-6 stroke-[1.5]" />
                  </button>
                )}
              </div>

              {/* Mobile-Only Minimal Swipe Dots Below Video */}
              {total > 1 && (
                <div className="flex lg:hidden items-center justify-center gap-1.5 mt-3.5">
                  {reels.map((r, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => selectReel(idx)}
                        aria-label={`Go to reel ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          active
                            ? "w-5 bg-[#C87D87]"
                            : "w-1.5 bg-[#D4C9BC] hover:bg-[#B8ABA0]"
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              {/* Desktop Bottom Controls */}
              {total > 1 && (
                <div className="hidden lg:flex items-center justify-between mt-4 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous reel"
                      className="w-8 h-8 rounded-full border border-[#D8CFC4] hover:border-[#C87D87] text-[#5C564F] hover:text-[#A6626A] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next reel"
                      className="w-8 h-8 rounded-full border border-[#D8CFC4] hover:border-[#C87D87] text-[#5C564F] hover:text-[#A6626A] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs font-mono text-[#706A63]">
                    <span className="text-[#1A1817] font-medium">
                      {String(safeIndex + 1).padStart(2, "0")}
                    </span>
                    <div className="w-24 h-[1.5px] bg-[#DCD4C9] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-[#C87D87]"
                        animate={{ width: `${((safeIndex + 1) / total) * 100}%` }}
                        transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                      />
                    </div>
                    <span>{String(total).padStart(2, "0")}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}