import { EXPERTISE_ITEMS, PHOTO_ASSETS } from "../data/studioData";
import { CroppedPhoto } from "./CroppedPhoto";

interface BrandAndExpertiseProps {
  onExploreAtelier: () => void;
}

export function BrandAndExpertise({ onExploreAtelier }: BrandAndExpertiseProps) {
  return (
    <>
      {/* SECTION 02 — BRAND INTRODUCTION (Warm Gallery Alabaster Contrast Band) */}
      <section
        id="studio"
        className="bg-[#F4F0EA] py-20 text-[#151412] md:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#8B6A37] uppercase">
                  02 · Brand Introduction
                </p>
                <h2 className="mt-4 font-serif text-[clamp(2rem,3.6vw,3.15rem)] font-normal leading-[1.12] tracking-tight text-[#151412]">
                  Beyond Interiors. Beyond Expectations.
                </h2>

                <div className="mt-8 space-y-5 text-base leading-[1.75] text-[#45413B]">
                  <p>
                    At VÉRA LUXE STUDIO, we approach interior design as an art
                    of creating experiences.
                  </p>
                  <p>
                    We transform ordinary spaces into extraordinary
                    environments through innovative concepts, striking material
                    combinations and meticulous attention to detail.
                  </p>
                  <p>
                    Our work is driven by a commitment to aesthetics,
                    functionality and individuality.
                  </p>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-[#151412]/12 pt-8">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium tracking-wider text-[#5A544B] uppercase">
                  <span>Bespoke Architecture</span>
                  <span aria-hidden="true">·</span>
                  <span>Tactile Materials</span>
                  <span aria-hidden="true">·</span>
                  <span>Global Commissions</span>
                </div>

                <button
                  type="button"
                  onClick={onExploreAtelier}
                  className="text-xs font-semibold tracking-[0.14em] text-[#151412] uppercase underline decoration-[#8B6A37] underline-offset-6 transition-colors hover:text-[#8B6A37] whitespace-nowrap shrink-0"
                >
                  Open 3D Spatial Atelier
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex h-full flex-col justify-between">
                <CroppedPhoto
                  src={PHOTO_ASSETS.walnutDoubleHeight}
                  alt="Double-height walnut architectural shelving and ivory boucle lounge interior"
                  objectPosition="50% 50%"
                  aspectClassName="aspect-video lg:h-full lg:min-h-[380px]"
                />
                <p className="mt-3 text-xs tracking-wide text-[#5E584F]">
                  Double-height architectural walnut library · Natural limestone &amp; bespoke steel glazing
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — OUR EXPERTISE */}
      <section
        id="expertise"
        className="border-t border-white/10 bg-[#0A0A0B] py-20 text-[#F5F2EC] md:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.2em] text-[#C9A46C] uppercase">
                03 · Our Expertise
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2rem,3.6vw,3.15rem)] font-normal leading-[1.12] tracking-tight text-[#F5F2EC]">
                Designed With Vision. Defined By Excellence.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#A7A095]">
              Six specialized architectural interior disciplines delivered from
              initial spatial strategy through bespoke material execution.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-px bg-white/10 md:grid-cols-2 lg:grid-cols-3">
            {EXPERTISE_ITEMS.map((item) => (
              <article
                key={item.number}
                className="flex flex-col justify-between bg-[#0E0E10] p-8 transition-colors duration-150 hover:bg-[#141417]"
              >
                <div>
                  <span className="font-mono text-xs tracking-widest text-[#C9A46C] tabular-nums">
                    {item.number}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-normal leading-snug text-[#F5F2EC]">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#ADA69B]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
