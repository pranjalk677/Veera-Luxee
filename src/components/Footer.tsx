import { BrandMark } from "./BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080809] py-14 text-[#A7A095]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-10 md:flex-row md:items-end">
          <BrandMark variant="footer" />

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium tracking-[0.16em] text-[#D0C9BE] uppercase">
            <a
              href="#contact"
              className="transition-colors hover:text-[#C9A46C]"
            >
              Instagram
            </a>
            <span aria-hidden="true" className="text-white/20">
              |
            </span>
            <a
              href="#projects"
              className="transition-colors hover:text-[#C9A46C]"
            >
              Pinterest
            </a>
            <span aria-hidden="true" className="text-white/20">
              |
            </span>
            <a
              href="#contact"
              className="transition-colors hover:text-[#C9A46C]"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 text-xs text-[#7F796F] sm:flex-row sm:items-center">
          <p>© 2026 VÉRA LUXE STUDIO. All Rights Reserved.</p>
          <p>Redefining Spaces. Elevating Living.</p>
        </div>
      </div>
    </footer>
  );
}
