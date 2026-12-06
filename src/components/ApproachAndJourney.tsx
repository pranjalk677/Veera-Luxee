import {
  DESIGN_APPROACH_PILLARS,
  PHOTO_ASSETS,
  PROJECT_JOURNEY_STEPS,
} from "../data/studioData";
import { CroppedPhoto } from "./CroppedPhoto";

interface ApproachAndJourneyProps {
  onDiscussProject: () => void;
}

export function ApproachAndJourney({
  onDiscussProject,
}: ApproachAndJourneyProps) {
  return (
    <>
      {/* SECTION 05 — OUR DESIGN APPROACH */}
      <section className="bg-[#F4F0EA] py-20 text-[#151412] md:py-28">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <CroppedPhoto
                src={PHOTO_ASSETS.travertineKitchen}
                alt="Curved Roman travertine kitchen island with suspended amber glass orbs"
                objectPosition="50% 50%"
                aspectClassName="aspect-video lg:h-full lg:min-h-[420px]"
              />
            </div>

            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#8B6A37] uppercase">
                  05 · Our Design Approach
                </p>
                <h2 className="mt-4 font-serif text-[clamp(2rem,3.6vw,3.15rem)] font-normal leading-[1.12] tracking-tight text-[#151412]">
                  Every Detail Has a Purpose.
                </h2>
                <p className="mt-6 text-base leading-[1.75] text-[#45413B]">
                  Great design is not simply about appearance. It is about how a
                  space works, feels and connects with the people who experience
                  it.
                </p>
              </div>

              <div className="mt-10 border-t border-[#151412]/15 pt-8">
                <p className="text-xs font-semibold tracking-[0.16em] text-[#6E675C] uppercase">
                  We bring together
                </p>
                <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
                  {DESIGN_APPROACH_PILLARS.map((pillar, index) => (
                    <li
                      key={pillar}
                      className="flex items-baseline gap-3 border-b border-[#151412]/10 pb-3 text-sm font-medium text-[#1F1E1C]"
                    >
                      <span className="font-mono text-xs text-[#8B6A37] tabular-nums">
                        0{index + 1}
                      </span>
                      <span>{pillar}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 06 — WHY VÉRA LUXE */}
      <section className="border-t border-white/10 bg-[#0D0D0F] py-20 text-[#F5F2EC] md:py-24">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.2em] text-[#C9A46C] uppercase">
                06 · Why Véra Luxe
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.12] tracking-tight text-[#F5F2EC]">
                A Distinctive Approach to Every Project.
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-[1.75] text-[#D0C9BE]">
                We believe every client deserves a design experience that
                reflects their individual vision.
              </p>
              <p className="mt-4 max-w-2xl text-base leading-[1.75] text-[#ADA69B]">
                Our focus is on personalized concepts, thoughtful planning,
                creative problem-solving and attention to every detail.
              </p>
            </div>

            <div className="lg:col-span-5">
              <CroppedPhoto
                src={PHOTO_ASSETS.brassGridSuite}
                alt="Architectural brass wall grid and curved ivory lounge chairs"
                objectPosition="50% 50%"
                aspectClassName="aspect-video"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07 — PROJECT JOURNEY */}
      <section className="border-t border-white/10 bg-[#121215] py-20 text-[#F5F2EC] md:py-28">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#C9A46C] uppercase">
              07 · Project Journey
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2rem,3.4vw,3rem)] font-normal leading-[1.12] tracking-tight text-[#F5F2EC]">
              From Initial Dialogue to Final Handover.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECT_JOURNEY_STEPS.map((step) => (
              <div
                key={step.number}
                className="flex flex-col justify-between bg-[#151518] p-8"
              >
                <div>
                  <span className="font-mono text-sm tracking-widest text-[#C9A46C] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-normal text-[#F5F2EC]">
                    {step.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#B2ABA0]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 08 — FINAL CTA */}
      <section className="relative isolate overflow-hidden border-t border-white/10 bg-[#0A0A0B] py-24 text-[#F5F2EC] md:py-32">
        <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden opacity-60 md:inset-0">
          <CroppedPhoto
            src={PHOTO_ASSETS.goldenMarbleLounge}
            alt="Luxury lounge featuring black veined marble and golden chandelier"
            objectPosition="50% 50%"
            aspectClassName="aspect-video w-full md:h-full md:aspect-auto"
            imgClassName="brightness-125 contrast-105"
          />
          <div
            aria-hidden="true"
            className="animate-hero-ambient-glow absolute inset-0 mix-blend-screen"
            style={{
              background:
                "radial-gradient(circle at 50% 35%, rgba(245, 212, 148, 0.28), transparent 62%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/90 via-[#0A0A0B]/50 to-[#0A0A0B]/85"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center md:px-10">
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A46C] uppercase">
            08 · Private Commissions
          </p>
          <h2 className="mt-4 font-serif text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal leading-[1.1] tracking-tight text-[#F5F2EC]">
            Let&apos;s Create Your Next Iconic Space.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#D8D2C8]">
            Have a vision for your dream property or commercial space? Let&apos;s
            bring it to life through thoughtful design and creative excellence.
          </p>
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={onDiscussProject}
              className="inline-flex min-h-[44px] items-center justify-center bg-[#C9A46C] px-8 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#0A0A0B] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#D9B882] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C]"
            >
              Discuss Your Project
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
