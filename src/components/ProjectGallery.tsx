import { useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import {
  GALLERY_CATEGORIES,
  ProjectCategory,
  STUDIO_PROJECTS,
  StudioProject,
} from "../data/studioData";
import { filterProjects, getCategoryCounts } from "../utils/gallery";
import { CroppedPhoto } from "./CroppedPhoto";

interface ProjectGalleryProps {
  onSelectProject: (project: StudioProject) => void;
}

export function ProjectGallery({ onSelectProject }: ProjectGalleryProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllPortfolio, setShowAllPortfolio] = useState(true);

  const categoryCounts = useMemo(
    () => getCategoryCounts(STUDIO_PROJECTS, GALLERY_CATEGORIES),
    []
  );

  const filteredProjects = useMemo(
    () => filterProjects(STUDIO_PROJECTS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const displayedProjects = useMemo(() => {
    if (showAllPortfolio || selectedCategory !== "All" || searchQuery.trim()) {
      return filteredProjects;
    }
    return filteredProjects.filter((p) => p.isSignature);
  }, [filteredProjects, showAllPortfolio, selectedCategory, searchQuery]);

  const showLeadBanner =
    selectedCategory === "All" &&
    !searchQuery.trim() &&
    displayedProjects.length >= 3;

  const leadProject = showLeadBanner ? displayedProjects[0] : null;
  const gridProjects = showLeadBanner
    ? displayedProjects.slice(1)
    : displayedProjects;

  return (
    <section
      id="projects"
      className="border-t border-white/10 bg-[#101012] py-20 text-[#F5F2EC] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#C9A46C] uppercase">
              04 · Signature Projects &amp; Portfolio
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2rem,3.6vw,3.25rem)] font-normal leading-[1.12] tracking-tight text-[#F5F2EC]">
              Spaces That Make a Statement.
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E877D]"
              />
              <input
                type="search"
                aria-label="Search projects by title, location, or material"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by location or material..."
                className="min-h-[44px] w-full border border-white/15 bg-[#0A0A0B] pl-10 pr-9 text-sm text-[#F5F2EC] placeholder:text-[#7E786E] focus:border-[#C9A46C] focus:outline-none sm:w-64"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear project search"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A7A095] hover:text-[#F5F2EC]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C] ${
                    isActive
                      ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                      : "border-white/15 bg-[#151518] text-[#CBC4B9] hover:border-white/35 hover:text-[#F5F2EC]"
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? "text-[#0A0A0B]/75" : "text-[#8C857B]"
                    }`}
                  >
                    {categoryCounts[category]}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            data-testid="gallery-result-count"
            className="font-mono text-xs tracking-wider text-[#9A9389] tabular-nums"
          >
            Showing {displayedProjects.length} of {STUDIO_PROJECTS.length} spaces
          </p>
        </div>

        {/* Responsive Project Gallery Grid */}
        {displayedProjects.length > 0 ? (
          <div className="mt-10 space-y-8">
            {/* Lead Signature Horizontal Feature (eliminates uneven 2+1 row heights) */}
            {leadProject && (
              <article
                key={leadProject.id}
                data-testid={`project-card-${leadProject.id}`}
                className="group border border-white/10 bg-[#141417] transition-colors duration-150 hover:border-[#C9A46C]/50"
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(leadProject)}
                  aria-label={`Inspect ${leadProject.title} — ${leadProject.category} project in ${leadProject.location}`}
                  className="grid w-full grid-cols-1 items-stretch text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C] lg:grid-cols-12"
                >
                  <div className="overflow-hidden lg:col-span-7">
                    <CroppedPhoto
                      src={leadProject.images[0].src}
                      alt={leadProject.images[0].alt}
                      objectPosition={leadProject.images[0].objectPosition}
                      aspectClassName="aspect-video lg:h-full"
                      imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.15]"
                    />
                  </div>
                  <div className="flex flex-col justify-between p-6 md:p-10 lg:col-span-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider text-[#B3ACA1] uppercase">
                        <span className="font-mono text-[#C9A46C] tabular-nums">
                          Project {leadProject.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{leadProject.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{leadProject.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {leadProject.areaSqFt.toLocaleString()} sq ft
                        </span>
                      </div>

                      <h3 className="mt-4 font-serif text-3xl font-normal tracking-tight text-[#F5F2EC] transition-colors group-hover:text-[#C9A46C] md:text-[2.25rem]">
                        {leadProject.title}
                      </h3>

                      <p className="mt-4 text-sm leading-relaxed text-[#C2BBB0] md:text-base">
                        {leadProject.shortDescription}
                      </p>

                      <p className="mt-4 text-xs leading-relaxed text-[#9A9389]">
                        {leadProject.designConcept.slice(0, 140)}...
                      </p>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold tracking-[0.14em] text-[#EAE4DA] uppercase">
                      <span>View Concept &amp; Spaces</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-[#C9A46C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </div>
                  </div>
                </button>
              </article>
            )}

            {/* Symmetric Multi-Column Grid */}
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {gridProjects.map((project) => {
                const cover = project.images[0];
                return (
                  <article
                    key={project.id}
                    data-testid={`project-card-${project.id}`}
                    className="group flex flex-col border border-white/10 bg-[#141417] transition-colors duration-150 hover:border-[#C9A46C]/50"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      aria-label={`Inspect ${project.title} — ${project.category} project in ${project.location}`}
                      className="flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
                    >
                      <div className="relative w-full overflow-hidden">
                        <CroppedPhoto
                          src={cover.src}
                          alt={cover.alt}
                          objectPosition={cover.objectPosition}
                          aspectClassName="aspect-video"
                          imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.15]"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6 md:p-7">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider text-[#B3ACA1] uppercase">
                            <span className="font-mono text-[#C9A46C] tabular-nums">
                              Project {project.index}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.location}</span>
                          </div>

                          <h3 className="mt-3 font-serif text-2xl font-normal tracking-tight text-[#F5F2EC] transition-colors group-hover:text-[#C9A46C]">
                            {project.title}
                          </h3>

                          <p className="mt-3 text-sm leading-relaxed text-[#B8B1A6]">
                            {project.shortDescription}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold tracking-[0.14em] text-[#EAE4DA] uppercase">
                          <span>View Concept &amp; Spaces</span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-4 w-4 text-[#C9A46C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-12 border border-white/10 bg-[#141417] p-12 text-center">
            <p className="font-serif text-2xl text-[#F5F2EC]">
              No projects match your current filter.
            </p>
            <p className="mt-2 text-sm text-[#A7A095]">
              Clear the search term or choose another architectural discipline.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center border border-[#C9A46C] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#C9A46C] uppercase transition-colors hover:bg-[#C9A46C] hover:text-[#0A0A0B]"
            >
              Reset Gallery Filters
            </button>
          </div>
        )}

        {/* Portfolio View Toggle */}
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => {
              if (selectedCategory !== "All" || searchQuery.trim()) {
                setSelectedCategory("All");
                setSearchQuery("");
                setShowAllPortfolio(true);
              } else {
                setShowAllPortfolio((prev) => !prev);
              }
            }}
            className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 px-8 py-3 text-xs font-semibold tracking-[0.16em] text-[#F5F2EC] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#C9A46C] hover:text-[#C9A46C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
          >
            {selectedCategory !== "All" || searchQuery.trim()
              ? "Explore Our Portfolio (View All)"
              : showAllPortfolio
                ? "Focus on Signature Triad"
                : "Explore Our Portfolio"}
          </button>
        </div>
      </div>
    </section>
  );
}
