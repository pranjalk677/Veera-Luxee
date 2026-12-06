export interface HeroPortraitSlide {
  id: string;
  src: string;
  alt: string;
  objectPositionClass: string;
  zoomOriginClass: string;
}

export interface HeroSlideState {
  activeIndex: number;
  outgoingIndex: number | null;
}

export type SlideLayerRole = "active" | "outgoing" | "idle";

export const HERO_SLIDE_INTERVAL_MS = 5800;
export const HERO_CROSSFADE_DURATION_MS = 1600;
export const HERO_ZOOM_DURATION_MS = 8500;

export const HERO_PORTRAIT_SLIDES: HeroPortraitSlide[] = [
  {
    id: "atrium",
    src: "/src/assets/images/hero_portrait_atrium_1796536345013.jpg",
    alt: "Double-height sunlit travertine penthouse atrium with sculpted ivory lounge and brass chandelier",
    objectPositionClass: "object-center md:object-[50%_58%]",
    zoomOriginClass: "origin-[50%_48%]",
  },
  {
    id: "salon",
    src: "/src/assets/images/hero_portrait_salon_1796536345113.jpg",
    alt: "Fluted smoked walnut and backlit honey-onyx residential salon interior",
    objectPositionClass: "object-center md:object-[50%_56%]",
    zoomOriginClass: "origin-[50%_46%]",
  },
  {
    id: "gallery",
    src: "/src/assets/images/hero_portrait_gallery_1796536345194.jpg",
    alt: "Marble foyer gallery with cascading champagne brass lights and architectural staircase",
    objectPositionClass: "object-center md:object-[50%_54%]",
    zoomOriginClass: "origin-[50%_44%]",
  },
];

export function getNextSlideIndex(
  currentIndex: number,
  totalSlides: number = HERO_PORTRAIT_SLIDES.length
): number {
  if (totalSlides <= 0) {
    return 0;
  }
  const normalized = ((currentIndex % totalSlides) + totalSlides) % totalSlides;
  return (normalized + 1) % totalSlides;
}

export function advanceHeroSlideState(
  state: HeroSlideState,
  totalSlides: number = HERO_PORTRAIT_SLIDES.length
): HeroSlideState {
  if (totalSlides <= 1) {
    return { activeIndex: 0, outgoingIndex: null };
  }
  const nextIndex = getNextSlideIndex(state.activeIndex, totalSlides);
  return {
    activeIndex: nextIndex,
    outgoingIndex: state.activeIndex,
  };
}

export function completeHeroTransitionState(
  state: HeroSlideState
): HeroSlideState {
  if (state.outgoingIndex === null) {
    return state;
  }
  return {
    activeIndex: state.activeIndex,
    outgoingIndex: null,
  };
}

export function getSlideLayerRole(
  index: number,
  state: HeroSlideState
): SlideLayerRole {
  if (index === state.activeIndex) {
    return "active";
  }
  if (state.outgoingIndex !== null && index === state.outgoingIndex) {
    return "outgoing";
  }
  return "idle";
}

export function shouldRunSlowZoom(role: SlideLayerRole): boolean {
  return role === "active" || role === "outgoing";
}
