import { useId } from "react";

interface BrandMarkProps {
  variant?: "navbar" | "hero" | "footer";
}

function ArchitecturalCrest({ sizeClass }: { sizeClass: string }) {
  const gradId = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      fill="none"
      className={`brand-crest-glow shrink-0 ${sizeClass}`}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="4"
          y1="4"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#B88B4A" />
          <stop offset="35%" stopColor="#FFF2D6" />
          <stop offset="65%" stopColor="#D7AE6E" />
          <stop offset="100%" stopColor="#F8E7C0" />
        </linearGradient>
      </defs>
      {/* Outer beveled architectural diamond frame */}
      <polygon
        points="20,2 38,20 20,38 2,20"
        stroke={`url(#${gradId})`}
        strokeWidth="1.35"
      />
      {/* Inner architectural square frame */}
      <rect
        x="9"
        y="9"
        width="22"
        height="22"
        stroke={`url(#${gradId})`}
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      {/* Interlocking sculptural V + L monogram */}
      <path
        d="M12.5 14L18.5 26.5L24.5 14"
        stroke={`url(#${gradId})`}
        strokeWidth="1.9"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M22.5 14V26.5H28.5"
        stroke="#FAF7F2"
        strokeWidth="1.65"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Apex specular highlight diamond */}
      <polygon points="20,4.8 21.6,7.2 20,9.6 18.4,7.2" fill="#FFF6DE" />
    </svg>
  );
}

export function BrandMark({ variant = "navbar" }: BrandMarkProps) {
  if (variant === "hero") {
    return (
      <div
        data-testid="hero-brand-signature"
        className="mb-6 inline-flex flex-col items-start gap-2.5"
      >
        <div className="flex items-center gap-3.5">
          <ArchitecturalCrest sizeClass="h-9 w-9 sm:h-11 sm:w-11" />
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2.5 leading-none">
              <span className="brand-gold-shine font-serif text-2xl font-bold tracking-[0.16em] uppercase sm:text-3xl">
                VÉRA LUXE
              </span>
              <span className="font-sans text-[11px] font-bold tracking-[0.34em] text-[#FAF7F2] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-xs">
                STUDIO
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-[1px] w-8 bg-gradient-to-r from-[#F6E6C2] to-[#C9A46C]/40"
              />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#ECD19D] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                Redefining Spaces. Elevating Living.
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "footer") {
    return (
      <div className="flex items-center gap-3.5">
        <ArchitecturalCrest sizeClass="h-9 w-9" />
        <div>
          <p className="flex items-baseline gap-2 leading-none">
            <span className="brand-gold-shine font-serif text-2xl font-bold tracking-[0.16em] uppercase">
              VÉRA LUXE
            </span>
            <span className="font-sans text-xs font-bold tracking-[0.3em] text-[#F5F2EC] uppercase">
              STUDIO
            </span>
          </p>
          <p className="mt-2 text-sm text-[#B8B1A6]">
            Modern Design. Timeless Impact.
          </p>
        </div>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-3">
      <ArchitecturalCrest sizeClass="h-7 w-7 sm:h-8 sm:w-8" />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className="brand-gold-shine font-serif text-lg font-bold tracking-[0.15em] uppercase sm:text-xl">
          VÉRA LUXE
        </span>
        <span className="font-sans text-[10px] font-bold tracking-[0.28em] text-[#F5F2EC] uppercase sm:text-[11px]">
          STUDIO
        </span>
      </span>
    </span>
  );
}
