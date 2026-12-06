import { useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface NavbarProps {
  onStartProject: () => void;
}

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Studio", href: "#studio" },
  { label: "Expertise", href: "#expertise" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export function Navbar({ onStartProject }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/95">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3.5 md:px-10">
        {/* Zone 1: Single-line Creative Brand Signature */}
        <a
          href="#home"
          aria-label="VÉRA LUXE STUDIO"
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A46C]"
        >
          <BrandMark variant="navbar" />
        </a>

        {/* Zone 2: 5 Concise Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8B2A8]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F5F2EC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A46C]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartProject}
            className="hidden sm:inline-flex items-center justify-center bg-[#C9A46C] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#0A0A0B] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D9B882] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
          >
            Start Your Project
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-[#F5F2EC] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#0A0A0B] px-6 py-5 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center text-sm font-medium text-[#D6D0C6] transition-colors hover:text-[#C9A46C]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartProject();
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center bg-[#C9A46C] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#0A0A0B] uppercase"
            >
              Start Your Project
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
