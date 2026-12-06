import test from "node:test";
import assert from "node:assert/strict";
import {
  HERO_CROSSFADE_DURATION_MS,
  HERO_PORTRAIT_SLIDES,
  HERO_SLIDE_INTERVAL_MS,
  HERO_ZOOM_DURATION_MS,
  advanceHeroSlideState,
  completeHeroTransitionState,
  getNextSlideIndex,
  getSlideLayerRole,
  shouldRunSlowZoom,
} from "./heroSlideshow";

test("HERO_PORTRAIT_SLIDES provides multiple full-bleed portrait interiors", () => {
  assert.ok(HERO_PORTRAIT_SLIDES.length >= 3);
  for (const slide of HERO_PORTRAIT_SLIDES) {
    assert.ok(slide.src.startsWith("/src/assets/images/hero_portrait_"));
    assert.ok(slide.alt.length > 10);
  }
});

test("zoom duration covers full active hold plus crossfade overlap without snapping", () => {
  assert.ok(
    HERO_ZOOM_DURATION_MS > HERO_SLIDE_INTERVAL_MS + HERO_CROSSFADE_DURATION_MS
  );
});

test("getNextSlideIndex advances sequentially one by one and wraps cleanly", () => {
  assert.equal(getNextSlideIndex(0, 3), 1);
  assert.equal(getNextSlideIndex(1, 3), 2);
  assert.equal(getNextSlideIndex(2, 3), 0);
  assert.equal(getNextSlideIndex(-1, 3), 0);
});

test("advanceHeroSlideState and completeHeroTransitionState keep outgoing slide zooming during crossfade", () => {
  const initial = { activeIndex: 0, outgoingIndex: null };
  assert.equal(getSlideLayerRole(0, initial), "active");
  assert.equal(getSlideLayerRole(1, initial), "idle");
  assert.equal(shouldRunSlowZoom(getSlideLayerRole(0, initial)), true);
  assert.equal(shouldRunSlowZoom(getSlideLayerRole(1, initial)), false);

  const transitioning = advanceHeroSlideState(initial, 3);
  assert.deepEqual(transitioning, { activeIndex: 1, outgoingIndex: 0 });
  assert.equal(getSlideLayerRole(1, transitioning), "active");
  assert.equal(getSlideLayerRole(0, transitioning), "outgoing");
  assert.equal(getSlideLayerRole(2, transitioning), "idle");
  assert.equal(shouldRunSlowZoom(getSlideLayerRole(1, transitioning)), true);
  assert.equal(shouldRunSlowZoom(getSlideLayerRole(0, transitioning)), true);
  assert.equal(shouldRunSlowZoom(getSlideLayerRole(2, transitioning)), false);

  const settled = completeHeroTransitionState(transitioning);
  assert.deepEqual(settled, { activeIndex: 1, outgoingIndex: null });
  assert.equal(getSlideLayerRole(1, settled), "active");
  assert.equal(getSlideLayerRole(0, settled), "idle");
  assert.equal(shouldRunSlowZoom(getSlideLayerRole(0, settled)), false);
});
