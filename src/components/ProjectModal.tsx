import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Compass, X } from "lucide-react";
import type { StudioProject } from "../data/studioData";
import { CroppedPhoto } from "./CroppedPhoto";

interface ProjectModalProps {
  project: StudioProject | null;
  onClose: () => void;
  onNavigateProject: (direction: "prev" | "next") => void;
  onInquireProject: (project: StudioProject) => void;
  onOpenInAtelier: (project: StudioProject) => void;
}

export function ProjectModal({
  project,
  onClose,
  onNavigateProject,
  onInquireProject,
  onOpenInAtelier,
}: ProjectModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        onNavigateProject("prev");
      } else if (event.key === "ArrowRight") {
        onNavigateProject("next");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose, onNavigateProject]);

  if (!project) return null;

  const activeImage = project.images[activeImageIdx] ?? project.images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-white/15 bg-[#121214] text-[#F5F2EC] shadow-2xl">
        {/* Top Modal Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/10 bg-[#121214]/95 px-6 py-4 md:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider text-[#B5AEA2] uppercase">
            <span className="font-mono text-[#C9A46C] tabular-nums">
              Project {project.index}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.location}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => onNavigateProject("prev")}
              className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-[#D6D0C6] transition-colors hover:border-[#C9A46C] hover:text-[#C9A46C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => onNavigateProject("next")}
              className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-[#D6D0C6] transition-colors hover:border-[#C9A46C] hover:text-[#C9A46C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={`Close ${project.title} details`}
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-[#1B1B1E] text-[#F5F2EC] transition-colors hover:border-[#C9A46C] hover:text-[#C9A46C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 md:p-8">
          {/* Active Project Photograph */}
          <div className="overflow-hidden border border-white/10">
            <CroppedPhoto
              src={activeImage.src}
              alt={activeImage.alt}
              objectPosition={activeImage.objectPosition}
              aspectClassName="aspect-video"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs tracking-wide text-[#A7A095]">
              {activeImage.caption}
            </p>
            <span className="font-mono text-xs text-[#8E877D] tabular-nums">
              View {activeImageIdx + 1} / {project.images.length}
            </span>
          </div>

          {/* Thumbnail Switcher */}
          {project.images.length > 1 && (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:max-w-md">
              {project.images.map((img, i) => {
                const selected = i === activeImageIdx;
                return (
                  <button
                    key={`${project.id}-img-${i}`}
                    type="button"
                    aria-label={`Show gallery view ${i + 1}: ${img.caption}`}
                    aria-pressed={selected}
                    onClick={() => setActiveImageIdx(i)}
                    className={`overflow-hidden border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C] ${
                      selected
                        ? "border-[#C9A46C] opacity-100"
                        : "border-white/15 opacity-60 hover:opacity-90"
                    }`}
                  >
                    <CroppedPhoto
                      src={img.src}
                      alt={img.alt}
                      objectPosition={img.objectPosition}
                      aspectClassName="aspect-video"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Narrative & Architectural Specification */}
          <div className="mt-8 grid grid-cols-1 gap-10 border-t border-white/10 pt-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div>
                <h2
                  id="project-modal-title"
                  className="font-serif text-3xl font-normal tracking-tight text-[#F5F2EC] md:text-4xl"
                >
                  {project.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#D8D2C8]">
                  {project.fullDescription}
                </p>
              </div>

              <div className="border-t border-white/10 pt-6">
                <h3 className="text-xs font-semibold tracking-[0.18em] text-[#C9A46C] uppercase">
                  The Design Concept
                </h3>
                <p className="mt-3 text-sm leading-[1.75] text-[#C2BBB0]">
                  {project.designConcept}
                </p>
              </div>

              <div className="border-t border-white/10 pt-6">
                <h3 className="text-xs font-semibold tracking-[0.18em] text-[#C9A46C] uppercase">
                  Lighting Strategy
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#C2BBB0]">
                  {project.lightingStrategy}
                </p>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="border border-white/10 bg-[#17171A] p-6">
                <h3 className="text-xs font-semibold tracking-[0.18em] text-[#C9A46C] uppercase">
                  Material Palette
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#DED8CE]">
                  {project.materialPalette.map((material) => (
                    <li
                      key={material}
                      className="flex items-start justify-between gap-3 border-b border-white/8 pb-2 last:border-b-0 last:pb-0"
                    >
                      <span>{material}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-white/10 bg-[#17171A] p-6">
                <h3 className="text-xs font-semibold tracking-[0.18em] text-[#C9A46C] uppercase">
                  Spatial Highlights
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#C7C0B5]">
                  {project.spatialHighlights.map((highlight) => (
                    <li key={highlight} className="leading-relaxed">
                      · {highlight}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#9C958B]">
                  <span>Total Area</span>
                  <span className="font-mono text-[#F5F2EC] tabular-nums">
                    {project.areaSqFt.toLocaleString()} sq ft
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => onInquireProject(project)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center bg-[#C9A46C] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#D9B882] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
                >
                  Commission a Similar Space
                </button>
                <button
                  type="button"
                  onClick={() => onOpenInAtelier(project)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-white/20 px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#F5F2EC] uppercase transition-colors hover:border-[#C9A46C] hover:text-[#C9A46C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
                >
                  <Compass className="h-4 w-4 text-[#C9A46C]" aria-hidden="true" />
                  Inspect Finish in 3D Atelier
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
