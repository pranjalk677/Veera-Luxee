import { useState } from "react";

interface CroppedPhotoProps {
  src: string;
  alt: string;
  objectPosition?: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
}

/**
 * Displays an architectural interior photograph cleanly cropped inside its 16:9 frame,
 * preventing any outer letterbox margins on both desktop and mobile viewports.
 */
export function CroppedPhoto({
  src,
  alt,
  objectPosition = "50% 52%",
  className = "",
  imgClassName = "",
  aspectClassName = "aspect-video",
}: CroppedPhotoProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#151517] ${aspectClassName} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setHasError(true)}
          style={{ objectPosition }}
          className={`h-full w-full object-cover scale-[1.12] ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1C1B19] via-[#141416] to-[#0B0B0C] p-6 text-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            className="mb-3 h-8 w-8 text-[#C9A46C]/70"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <rect x="6" y="10" width="36" height="28" rx="1" />
            <path d="M6 31l11-10 8 7 6-5 11 8" />
            <circle cx="17" cy="18" r="2.5" />
          </svg>
          <p className="font-serif text-base text-[#EAE4DA]">{alt}</p>
        </div>
      )}
    </div>
  );
}
