import { useEffect, useState } from "react";
import { ArrowDownRight } from "lucide-react";
import {
  HERO_CROSSFADE_DURATION_MS,
  HERO_PORTRAIT_SLIDES,
  HERO_SLIDE_INTERVAL_MS,
  HeroSlideState,
  advanceHeroSlideState,
  completeHeroTransitionState,
  getSlideLayerRole,
  shouldRunSlowZoom,
} from "../utils/heroSlideshow";

interface HeroSectionProps {
  onDiscoverWork: () => void;
  onStartProject: () => void;
}

export function HeroSection({
  onDiscoverWork,
  onStartProject,
}: HeroSectionProps) {
  const [slideState, setSlideState] = useState<HeroSlideState>({
    activeIndex: 0,
    outgoingIndex: null,
  });

  useEffect(() => {
    let settleTimer: number | undefined;

    const intervalId = window.setInterval(() => {
      setSlideState((prev) => advanceHeroSlideState(prev));
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        setSlideState((prev) => completeHeroTransitionState(prev));
      }, HERO_CROSSFADE_DURATION_MS + 100);
    }, HERO_SLIDE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(settleTimer);
    };
  }, []);

  const activeSlide = HERO_PORTRAIT_SLIDES[slideState.activeIndex];

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-[#0A0A0B]"
    >
      <div className="relative flex min-h-[calc(100svh-68px)] w-full flex-col justify-end">
        {/* Immediate Full-Viewport Portrait Architectural Slideshow with Slow Ken Burns Zoom */}
        <div
          data-testid="hero-animated-backdrop"
          data-active-index={slideState.activeIndex}
          data-outgoing-index={slideState.outgoingIndex ?? ""}
          data-active-slide-id={activeSlide.id}
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#12110F]"
        >
          {HERO_PORTRAIT_SLIDES.map((slide, index) => {
            const role = getSlideLayerRole(index, slideState);
            const zoomActive = shouldRunSlowZoom(role);

            const layerClass =
              role === "active"
                ? "z-10 opacity-100"
                : role === "outgoing"
                  ? "z-[5] opacity-100"
                  : "z-0 opacity-0";

            return (
              <div
                key={slide.id}
                data-testid={`hero-slide-${slide.id}`}
                data-slide-role={role}
                className={`absolute inset-0 overflow-hidden transition-opacity duration-[1600ms] ease-in-out ${layerClass}`}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className={`h-full w-full object-cover brightness-[1.08] contrast-[1.04] saturate-[1.06] ${slide.objectPositionClass} ${slide.zoomOriginClass} ${
                    zoomActive ? "animate-hero-slow-zoom" : "scale-100"
                  }`}
                />
              </div>
            );
          })}

          {/* Warm Champagne Architectural Light Sweep */}
          <div
            aria-hidden="true"
            className="animate-hero-light-sweep pointer-events-none absolute -inset-12 z-20 mix-blend-screen"
            style={{
              background:
                "linear-gradient(112deg, transparent 22%, rgba(218, 178, 114, 0.22) 42%, rgba(255, 246, 224, 0.34) 50%, rgba(218, 178, 114, 0.2) 58%, transparent 76%)",
            }}
          />

          {/* Soft Golden Highlight Bloom */}
          <div
            aria-hidden="true"
            className="animate-hero-ambient-glow pointer-events-none absolute inset-0 z-20 mix-blend-screen"
            style={{
              background:
                "radial-gradient(circle at 66% 32%, rgba(255, 232, 178, 0.28) 0%, rgba(201, 164, 108, 0.12) 38%, transparent 68%)",
            }}
          />

          {/* Targeted Editorial Legibility Vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-20 bg-gradient-to-t from-[#0A0A0B]/95 via-[#0A0A0B]/62 via-52% to-transparent md:from-[#0A0A0B]/90 md:via-[#0A0A0B]/30 md:via-40% md:to-[#0A0A0B]/10"
          />
          <div
            aria-hidden="true"
            className="hidden md:block absolute inset-0 z-20"
            style={{
              background:
                "radial-gradient(ellipse 68% 72% at 14% 76%, rgba(10, 10, 11, 0.84) 0%, rgba(10, 10, 11, 0.45) 54%, transparent 100%)",
            }}
          />
        </div>

        {/* Hero Foreground Content: Starts directly from the main architectural quote */}
        <div className="relative z-30 mx-auto w-full max-w-[1280px] px-6 pb-14 pt-20 md:px-10 md:pb-20 md:pt-24">
          <div className="max-w-3xl">
            <h1 className="font-serif text-[clamp(2.55rem,5.4vw,4.75rem)] font-medium leading-[1.06] tracking-tight text-[#FAF7F2] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
              Where Architecture Meets Extraordinary Living.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#F2ECE2] drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] md:text-lg">
              We design distinctive interiors that bring together contemporary
              architecture, luxurious materials and innovative design thinking.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#DED6C9] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] md:text-base">
              Every project is an expression of individuality, sophistication
              and modern living.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onDiscoverWork}
                className="inline-flex min-h-[44px] items-center gap-2.5 bg-[#C9A46C] px-7 py-3 text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D9B882] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
              >
                Discover Our Work
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onStartProject}
                className="inline-flex min-h-[44px] items-center justify-center border border-white/40 bg-[#0A0A0B]/70 px-7 py-3 text-xs font-semibold tracking-[0.14em] text-[#FAF7F2] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#C9A46C] hover:text-[#C9A46C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
              >
                Start Your Project
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
