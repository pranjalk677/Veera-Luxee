import { useState, type ChangeEvent } from "react";
import {
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Music,
  Upload,
} from "lucide-react";
import { STUDIO_PROJECTS } from "../data/studioData";
import { CroppedPhoto } from "./CroppedPhoto";
import { SpatialAtelier3D, type AtelierFinish } from "./SpatialAtelier3D";

type AtelierTab = "3d" | "concept" | "motion" | "soundscape" | "brief";
type ImageResolution = "1K" | "2K" | "4K";
type ImageRatio = "16:9" | "4:3" | "1:1" | "3:4";
type VideoRatio = "16:9" | "9:16";
type SoundMode = "clip" | "pro";
type BriefDepth = "fast" | "standard" | "interactive" | "deep";

interface DesignBriefResult {
  conceptTitle: string;
  spatialThesis: string;
  materialPalette: Array<{ name: string; finish: string; application: string }>;
  lightingStrategy: string;
  planningRecommendations: string[];
}

interface AtelierAISuiteProps {
  finish: AtelierFinish;
  onChangeFinish: (finish: AtelierFinish) => void;
  activeTab: AtelierTab;
  onChangeTab: (tab: AtelierTab) => void;
}

const TAB_ITEMS: Array<{ id: AtelierTab; label: string; icon: typeof Layers }> =
  [
    { id: "3d", label: "3D Spatial View", icon: Layers },
    { id: "concept", label: "Concept Render", icon: ImageIcon },
    { id: "motion", label: "Animate Space", icon: Film },
    { id: "soundscape", label: "Ambient Score", icon: Music },
    { id: "brief", label: "Design Brief AI", icon: Layers },
  ];

export function AtelierAISuite({
  finish,
  onChangeFinish,
  activeTab,
  onChangeTab,
}: AtelierAISuiteProps) {
  // Concept Render state (gemini-3-pro-image-preview)
  const [conceptPrompt, setConceptPrompt] = useState(
    "Double-height penthouse salon with honed Nero Marquina marble fireplace, warm smoked walnut shelving, ivory boucle sofa, and recessed warm architectural cove lighting"
  );
  const [imageSize, setImageSize] = useState<ImageResolution>("2K");
  const [imageRatio, setImageRatio] = useState<ImageRatio>("16:9");
  const [conceptLoading, setConceptLoading] = useState(false);
  const [conceptError, setConceptError] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  // Motion Study state (gemini-omni-1.2-flash via Interactions API)
  const [selectedRefImage, setSelectedRefImage] = useState<string>(
    STUDIO_PROJECTS[0].images[0].src
  );
  const [uploadedMotionImage, setUploadedMotionImage] = useState<{
    dataUrl: string;
    mimeType: string;
    name: string;
  } | null>(null);
  const [motionPrompt, setMotionPrompt] = useState(
    "Slow architectural camera glide revealing warm light across dark stone surfaces, brass accents, and soft linen drapery."
  );
  const [videoRatio, setVideoRatio] = useState<VideoRatio>("16:9");
  const [motionLoading, setMotionLoading] = useState(false);
  const [motionError, setMotionError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  // Soundscape state (lyria-3-clip-preview / lyria-3-pro-preview)
  const [soundPrompt, setSoundPrompt] = useState(
    "Minimalist warm felt piano, soft architectural string pads, and serene evening penthouse resonance."
  );
  const [soundMode, setSoundMode] = useState<SoundMode>("clip");
  const [soundUseRefImage, setSoundUseRefImage] = useState(true);
  const [soundLoading, setSoundLoading] = useState(false);
  const [soundError, setSoundError] = useState<string | null>(null);
  const [soundResult, setSoundResult] = useState<{
    audioDataUrl: string;
    notes: string;
    modelUsed: string;
  } | null>(null);

  // Design Brief AI state (gemini-4-hydrogen / gemini-4-carbon / gemini-4-neon / gemini-3.1-flash-lite)
  const [briefPrompt, setBriefPrompt] = useState(
    "A 4,500 sq ft penthouse overlooking the city with an open culinary gallery, quiet acoustic reading lounge, and monolithic stone fireplace."
  );
  const [briefPropertyType, setBriefPropertyType] = useState(
    "Luxury Apartment & Penthouse"
  );
  const [briefDepth, setBriefDepth] = useState<BriefDepth>("standard");
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [briefResult, setBriefResult] = useState<{
    modelUsed: string;
    brief: DesignBriefResult;
  } | null>(null);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedMotionImage({
          dataUrl: reader.result,
          mimeType: file.type || "image/jpeg",
          name: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateConcept = async () => {
    setConceptLoading(true);
    setConceptError(null);
    try {
      const res = await fetch("/api/ai/generate-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: conceptPrompt,
          imageSize,
          aspectRatio: imageRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to generate concept visual.");
      }
      setGeneratedImageUrl(data.imageUrl);
    } catch (err) {
      setConceptError(
        err instanceof Error ? err.message : "Concept generation failed."
      );
    } finally {
      setConceptLoading(false);
    }
  };

  const handleAnimateSpace = async () => {
    setMotionLoading(true);
    setMotionError(null);
    try {
      const payload = uploadedMotionImage
        ? {
            imageBase64: uploadedMotionImage.dataUrl,
            mimeType: uploadedMotionImage.mimeType,
            motionPrompt,
            aspectRatio: videoRatio,
          }
        : {
            imageUrl: selectedRefImage,
            motionPrompt,
            aspectRatio: videoRatio,
          };

      const res = await fetch("/api/ai/animate-space", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to animate interior photograph.");
      }
      setGeneratedVideoUrl(data.videoUrl);
    } catch (err) {
      setMotionError(
        err instanceof Error ? err.message : "Video animation failed."
      );
    } finally {
      setMotionLoading(false);
    }
  };

  const handleGenerateSoundscape = async () => {
    setSoundLoading(true);
    setSoundError(null);
    try {
      const res = await fetch("/api/ai/generate-soundscape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: soundPrompt,
          mode: soundMode,
          imageUrl: soundUseRefImage ? selectedRefImage : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to compose spatial soundscape.");
      }
      setSoundResult(data);
    } catch (err) {
      setSoundError(
        err instanceof Error ? err.message : "Soundscape generation failed."
      );
    } finally {
      setSoundLoading(false);
    }
  };

  const handleGenerateBrief = async () => {
    setBriefLoading(true);
    setBriefError(null);
    try {
      const res = await fetch("/api/ai/design-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: briefPrompt,
          propertyType: briefPropertyType,
          depth: briefDepth,
          imageUrl: selectedRefImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to generate architectural brief.");
      }
      setBriefResult(data);
    } catch (err) {
      setBriefError(
        err instanceof Error ? err.message : "Design brief synthesis failed."
      );
    } finally {
      setBriefLoading(false);
    }
  };

  return (
    <section
      id="atelier"
      className="border-t border-white/10 bg-[#0A0A0B] py-20 text-[#F5F2EC] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#C9A46C] uppercase">
              Interactive Spatial &amp; Concept Atelier
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2rem,3.4vw,3rem)] font-normal leading-[1.12] tracking-tight text-[#F5F2EC]">
              Explore Materials, Lighting &amp; Spatial Concepts.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="VÉRA LUXE Interactive Atelier Modes"
            className="flex flex-wrap gap-1.5 lg:flex-nowrap"
          >
            {TAB_ITEMS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onChangeTab(tab.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A46C] ${
                    isSelected
                      ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                      : "border-white/15 bg-[#141417] text-[#CBC4B9] hover:border-white/35 hover:text-[#F5F2EC]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10">
          {/* TAB 1: Interactive 3D Spatial Pavilion */}
          {activeTab === "3d" && (
            <SpatialAtelier3D finish={finish} onChangeFinish={onChangeFinish} />
          )}

          {/* TAB 2: High-Resolution Concept Render (gemini-3-pro-image-preview) */}
          {activeTab === "concept" && (
            <div className="grid grid-cols-1 gap-8 border border-white/10 bg-[#121215] p-6 md:p-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <div>
                  <h3 className="font-serif text-2xl text-[#F5F2EC]">
                    Bespoke Concept Visualizer
                  </h3>
                  <p className="mt-2 text-sm text-[#B2ABA0]">
                    Compose architectural interior studies at 1K, 2K, or 4K
                    resolution using Studio Pro imaging.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="concept-prompt"
                    className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase"
                  >
                    Architectural Concept Prompt
                  </label>
                  <textarea
                    id="concept-prompt"
                    rows={4}
                    value={conceptPrompt}
                    onChange={(e) => setConceptPrompt(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#0A0A0B] p-3 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase">
                    Output Resolution
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(["1K", "2K", "4K"] as ImageResolution[]).map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={imageSize === size}
                        onClick={() => setImageSize(size)}
                        className={`min-h-[40px] border text-xs font-mono font-medium transition-colors ${
                          imageSize === size
                            ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                            : "border-white/15 bg-[#0A0A0B] text-[#D8D2C8] hover:border-white/35"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase">
                    Aspect Ratio
                  </span>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {(["16:9", "4:3", "1:1", "3:4"] as ImageRatio[]).map(
                      (ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          aria-pressed={imageRatio === ratio}
                          onClick={() => setImageRatio(ratio)}
                          className={`min-h-[40px] border text-xs font-mono transition-colors ${
                            imageRatio === ratio
                              ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                              : "border-white/15 bg-[#0A0A0B] text-[#D8D2C8] hover:border-white/35"
                          }`}
                        >
                          {ratio}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={conceptLoading}
                  onClick={handleGenerateConcept}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#C9A46C] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#D9B882] disabled:opacity-60"
                >
                  {conceptLoading && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Generate {imageSize} Concept Visual
                </button>

                {conceptError && (
                  <div
                    role="alert"
                    className="border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-200"
                  >
                    {conceptError}
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center border border-white/10 bg-[#0A0A0B] p-4 lg:col-span-7">
                {generatedImageUrl ? (
                  <img
                    src={generatedImageUrl}
                    alt="Generated luxury architectural concept study"
                    referrerPolicy="no-referrer"
                    className="max-h-[460px] w-full object-contain"
                  />
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center p-8 text-center">
                    <ImageIcon
                      className="mb-3 h-8 w-8 text-[#C9A46C]/60"
                      aria-hidden="true"
                    />
                    <p className="font-serif text-xl text-[#EAE4DA]">
                      Architectural Render Canvas
                    </p>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#9A9389]">
                      Select 1K, 2K, or 4K output resolution and describe your
                      desired space, materials, and lighting mood.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Animate Space Photo into Video (gemini-omni-1.2-flash Interactions API) */}
          {activeTab === "motion" && (
            <div className="grid grid-cols-1 gap-8 border border-white/10 bg-[#121215] p-6 md:p-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-5">
                <div>
                  <h3 className="font-serif text-2xl text-[#F5F2EC]">
                    Architectural Motion Study
                  </h3>
                  <p className="mt-2 text-sm text-[#B2ABA0]">
                    Upload an interior photograph or select a VÉRA LUXE space to
                    animate a subtle architectural camera walkthrough.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="motion-photo-upload"
                    className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-dashed border-white/25 bg-[#0A0A0B] px-4 py-3 text-xs font-medium tracking-wider text-[#EAE4DA] uppercase transition-colors hover:border-[#C9A46C]"
                  >
                    <Upload className="h-4 w-4 text-[#C9A46C]" aria-hidden="true" />
                    {uploadedMotionImage
                      ? `Uploaded: ${uploadedMotionImage.name}`
                      : "Upload Interior Photo (PNG / JPG)"}
                  </label>
                  <input
                    id="motion-photo-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </div>

                <div>
                  <label
                    htmlFor="motion-ref-select"
                    className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase"
                  >
                    Or Select Reference Space
                  </label>
                  <select
                    id="motion-ref-select"
                    value={selectedRefImage}
                    onChange={(e) => {
                      setUploadedMotionImage(null);
                      setSelectedRefImage(e.target.value);
                    }}
                    className="mt-2 min-h-[42px] w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                  >
                    {STUDIO_PROJECTS.map((proj) => (
                      <option key={proj.id} value={proj.images[0].src}>
                        {proj.title} ({proj.location})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="motion-prompt"
                    className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase"
                  >
                    Camera &amp; Lighting Direction
                  </label>
                  <textarea
                    id="motion-prompt"
                    rows={3}
                    value={motionPrompt}
                    onChange={(e) => setMotionPrompt(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#0A0A0B] p-3 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase">
                    Video Aspect Ratio
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["16:9", "9:16"] as VideoRatio[]).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        aria-pressed={videoRatio === ratio}
                        onClick={() => setVideoRatio(ratio)}
                        className={`min-h-[40px] border text-xs font-mono transition-colors ${
                          videoRatio === ratio
                            ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                            : "border-white/15 bg-[#0A0A0B] text-[#D8D2C8]"
                        }`}
                      >
                        {ratio === "16:9" ? "16:9 Landscape" : "9:16 Portrait"}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={motionLoading}
                  onClick={handleAnimateSpace}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#C9A46C] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#D9B882] disabled:opacity-60"
                >
                  {motionLoading && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Animate Interior into Video
                </button>

                {motionError && (
                  <div
                    role="alert"
                    className="border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-200"
                  >
                    {motionError}
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center border border-white/10 bg-[#0A0A0B] p-4 lg:col-span-7">
                {generatedVideoUrl ? (
                  <video
                    src={generatedVideoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="max-h-[460px] w-full bg-black"
                  />
                ) : uploadedMotionImage ? (
                  <img
                    src={uploadedMotionImage.dataUrl}
                    alt="Uploaded interior photograph ready for animation"
                    className="max-h-[420px] w-full object-contain"
                  />
                ) : (
                  <div className="space-y-3">
                    <CroppedPhoto
                      src={selectedRefImage}
                      alt="Selected studio reference interior"
                      aspectClassName="aspect-video"
                    />
                    <p className="text-center text-xs text-[#9A9389]">
                      Source frame ready for {videoRatio} architectural video animation.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: Spatial Soundscape (lyria-3-clip-preview / lyria-3-pro-preview) */}
          {activeTab === "soundscape" && (
            <div className="grid grid-cols-1 gap-8 border border-white/10 bg-[#121215] p-6 md:p-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <div>
                  <h3 className="font-serif text-2xl text-[#F5F2EC]">
                    Architectural Ambient Score
                  </h3>
                  <p className="mt-2 text-sm text-[#B2ABA0]">
                    Compose a 30-second atmosphere preview or full-length spatial
                    soundtrack tailored to an interior environment.
                  </p>
                </div>

                <div>
                  <span className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase">
                    Composition Duration Model
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={soundMode === "clip"}
                      onClick={() => setSoundMode("clip")}
                      className={`min-h-[42px] border px-3 text-xs font-medium transition-colors ${
                        soundMode === "clip"
                          ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                          : "border-white/15 bg-[#0A0A0B] text-[#D8D2C8]"
                      }`}
                    >
                      30s Gallery Clip
                    </button>
                    <button
                      type="button"
                      aria-pressed={soundMode === "pro"}
                      onClick={() => setSoundMode("pro")}
                      className={`min-h-[42px] border px-3 text-xs font-medium transition-colors ${
                        soundMode === "pro"
                          ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                          : "border-white/15 bg-[#0A0A0B] text-[#D8D2C8]"
                      }`}
                    >
                      Full-Length Suite
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sound-prompt"
                    className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase"
                  >
                    Sonic Atmosphere Prompt
                  </label>
                  <textarea
                    id="sound-prompt"
                    rows={3}
                    value={soundPrompt}
                    onChange={(e) => setSoundPrompt(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#0A0A0B] p-3 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-3 text-xs text-[#CCC5BA]">
                  <input
                    type="checkbox"
                    checked={soundUseRefImage}
                    onChange={(e) => setSoundUseRefImage(e.target.checked)}
                    className="h-4 w-4 accent-[#C9A46C]"
                  />
                  Inspire timbre from the selected reference space photo
                </label>

                <button
                  type="button"
                  disabled={soundLoading}
                  onClick={handleGenerateSoundscape}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#C9A46C] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#D9B882] disabled:opacity-60"
                >
                  {soundLoading && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Compose Ambient Score
                </button>

                {soundError && (
                  <div
                    role="alert"
                    className="border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-200"
                  >
                    {soundError}
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center border border-white/10 bg-[#0A0A0B] p-6 lg:col-span-6">
                {soundResult ? (
                  <div className="space-y-5">
                    <p className="text-xs font-medium tracking-wider text-[#C9A46C] uppercase">
                      Composed Spatial Audio
                    </p>
                    <audio
                      controls
                      src={soundResult.audioDataUrl}
                      className="w-full"
                    />
                    {soundResult.notes && (
                      <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-[#B8B1A6]">
                        {soundResult.notes}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <Music
                      className="mx-auto mb-3 h-8 w-8 text-[#C9A46C]/60"
                      aria-hidden="true"
                    />
                    <p className="font-serif text-xl text-[#EAE4DA]">
                      Space Acoustic Atmosphere
                    </p>
                    <p className="mt-2 text-xs text-[#9A9389]">
                      Generate MP3 architectural ambience paired to your space’s
                      material warmth and evening lighting.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: Architectural Design Brief Intelligence */}
          {activeTab === "brief" && (
            <div className="grid grid-cols-1 gap-8 border border-white/10 bg-[#121215] p-6 md:p-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-5">
                <div>
                  <h3 className="font-serif text-2xl text-[#F5F2EC]">
                    Architectural Brief Synthesizer
                  </h3>
                  <p className="mt-2 text-sm text-[#B2ABA0]">
                    Outline your property goals to receive a curated material
                    palette, lighting strategy, and space-planning direction.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="brief-property-type"
                    className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase"
                  >
                    Property Discipline
                  </label>
                  <select
                    id="brief-property-type"
                    value={briefPropertyType}
                    onChange={(e) => setBriefPropertyType(e.target.value)}
                    className="mt-2 min-h-[42px] w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                  >
                    <option value="Luxury Residence">Luxury Residence</option>
                    <option value="Luxury Apartment & Penthouse">
                      Luxury Apartment &amp; Penthouse
                    </option>
                    <option value="Commercial & Corporate Interior">
                      Commercial &amp; Corporate Interior
                    </option>
                    <option value="Premium Kitchen & Dining">
                      Premium Kitchen &amp; Dining
                    </option>
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase">
                    Reasoning Depth
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "fast", label: "Quick Sketch" },
                        { id: "standard", label: "Studio Standard" },
                        { id: "interactive", label: "Interactive Concept" },
                        { id: "deep", label: "Deep Specification" },
                      ] as Array<{ id: BriefDepth; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={briefDepth === opt.id}
                        onClick={() => setBriefDepth(opt.id)}
                        className={`min-h-[40px] border px-2 text-xs font-medium transition-colors ${
                          briefDepth === opt.id
                            ? "border-[#C9A46C] bg-[#C9A46C] text-[#0A0A0B]"
                            : "border-white/15 bg-[#0A0A0B] text-[#D8D2C8]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="brief-prompt"
                    className="block text-xs font-medium tracking-wider text-[#C9A46C] uppercase"
                  >
                    Space Goals &amp; Architectural Context
                  </label>
                  <textarea
                    id="brief-prompt"
                    rows={4}
                    value={briefPrompt}
                    onChange={(e) => setBriefPrompt(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#0A0A0B] p-3 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  disabled={briefLoading}
                  onClick={handleGenerateBrief}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#C9A46C] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#D9B882] disabled:opacity-60"
                >
                  {briefLoading && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Generate Architectural Brief
                </button>

                {briefError && (
                  <div
                    role="alert"
                    className="border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-200"
                  >
                    {briefError}
                  </div>
                )}
              </div>

              <div className="border border-white/10 bg-[#0A0A0B] p-6 lg:col-span-7">
                {briefResult ? (
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs font-medium tracking-wider text-[#C9A46C] uppercase">
                        Proposed Concept Direction
                      </p>
                      <h4 className="mt-2 font-serif text-3xl text-[#F5F2EC]">
                        {briefResult.brief.conceptTitle}
                      </h4>
                      <p className="mt-3 text-sm leading-relaxed text-[#D0C9BE]">
                        {briefResult.brief.spatialThesis}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-5">
                      <h5 className="text-xs font-semibold tracking-wider text-[#C9A46C] uppercase">
                        Material Palette
                      </h5>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {briefResult.brief.materialPalette?.map((mat) => (
                          <div
                            key={mat.name}
                            className="border border-white/10 bg-[#141417] p-3.5"
                          >
                            <p className="text-sm font-medium text-[#F5F2EC]">
                              {mat.name}
                            </p>
                            <p className="mt-1 text-xs text-[#C9A46C]">
                              {mat.finish}
                            </p>
                            <p className="mt-1 text-xs text-[#A7A095]">
                              {mat.application}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-5">
                      <h5 className="text-xs font-semibold tracking-wider text-[#C9A46C] uppercase">
                        Lighting Strategy
                      </h5>
                      <p className="mt-2 text-sm leading-relaxed text-[#C2BBB0]">
                        {briefResult.brief.lightingStrategy}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-5">
                      <h5 className="text-xs font-semibold tracking-wider text-[#C9A46C] uppercase">
                        Planning Recommendations
                      </h5>
                      <ul className="mt-2 space-y-2 text-sm text-[#C2BBB0]">
                        {briefResult.brief.planningRecommendations?.map((rec) => (
                          <li key={rec}>· {rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full min-h-[340px] flex-col items-center justify-center p-8 text-center">
                    <p className="font-serif text-2xl text-[#EAE4DA]">
                      Curated Specification Output
                    </p>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9A9389]">
                      Generate a tailored concept thesis, tactile material
                      specifications, and lighting direction for your property.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
