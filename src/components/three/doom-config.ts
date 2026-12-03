/**
 * Everything you are likely to tweak about the 3D Doctor Doom experience lives here.
 *
 * Units: the model is normalised at runtime so it stands MODEL_HEIGHT world units tall with
 * its feet on y = 0 and its body centred on x = z = 0. The source GLB faces +Z (towards the
 * default camera), so rotation.y = 0 means "looking into the lens".
 */

/** Optimised copy of src/assets/victor_von_doom.glb (see `npm run optimize:model`). */
export const DOOM_MODEL_URL = "/models/doctor-doom.glb";
/** Phone weight: 1024px textures, no clearcoat/specular layers (scripts/optimize-model-mobile.mjs). */
export const DOOM_MODEL_URL_MOBILE = "/models/doctor-doom-mobile.glb";

export const MODEL_HEIGHT = 2;

export type Vec3 = [number, number, number];

/**
 * Heights measured from the model's own skeleton (Mixamo bones) when it loads, so framing
 * follows the real proportions rather than guesses: "head" is the head bone, "chest" the upper
 * spine, "hips" the pelvis, "feet" the floor.
 */
export type Anchor = "feet" | "hips" | "chest" | "head";

export type ScenePose = {
  model: {
    /** World offset of the whole figure. */
    position: Vec3;
    /** Euler radians. y turns him left (−) / right (+); x tips him towards (+) / away (−). */
    rotation: Vec3;
    scale: number;
  };
  camera: {
    /** Both vectors are relative to the anchor point (0, anchorHeight, 0) on the model. */
    anchor: Anchor;
    position: Vec3;
    target: Vec3;
    /** Vertical field of view in degrees. Lower = more telephoto / cinematic. */
    fov: number;
  };
  /**
   * Lens shift in screen space (-1…1 of the viewport, like a tilt-shift lens). Moves the
   * subject on screen without changing perspective: x 0.4 = right of centre, y −0.2 = lower.
   * This is what keeps him on the right on wide screens regardless of aspect ratio.
   */
  frame: { x: number; y: number };
  /** Light multipliers: key = white front light, rim = emerald back light. */
  light: { key: number; rim: number };
};

export type SceneKey = "hero" | "threat" | "reveal" | "revealHold" | "final";
export type Breakpoint = "mobile" | "tablet" | "desktop";

/** Order of the keyframes on the master timeline (1 time unit between each). */
export const SCENE_ORDER: SceneKey[] = ["hero", "threat", "reveal", "revealHold", "final"];

export const BREAKPOINTS: Record<Breakpoint, string> = {
  mobile: "(max-width: 767px)",
  tablet: "(min-width: 768px) and (max-width: 1023px)",
  desktop: "(min-width: 1024px)",
};

const d = (deg: number) => (deg * Math.PI) / 180;

export const SCENES: Record<Breakpoint, Record<SceneKey, ScenePose>> = {
  desktop: {
    // Scene 1 — stands on the right, turned towards the title.
    hero: {
      model: { position: [0, 0, 0], rotation: [0, d(-28), 0], scale: 1 },
      camera: { anchor: "hips", position: [0, 0.05, 5.1], target: [0, 0.02, 0], fov: 30 },
      frame: { x: 0.42, y: -0.08 },
      light: { key: 1, rim: 1 },
    },
    // Scene 2 — turns into the lens, steps to centre, camera pushes in.
    threat: {
      model: { position: [0, 0, 0.15], rotation: [0, d(-4), 0], scale: 1.04 },
      camera: { anchor: "chest", position: [0, 0.08, 4.3], target: [0, 0.02, 0], fov: 28 },
      frame: { x: 0, y: -0.04 },
      light: { key: 0.85, rim: 1.25 },
    },
    // Scene 3 — three-quarter profile, tight on the mask; text sits on the left.
    reveal: {
      model: { position: [0, 0, 0.1], rotation: [0, d(34), 0], scale: 1.04 },
      camera: { anchor: "head", position: [0.18, 0.04, 2.05], target: [0, -0.06, 0], fov: 26 },
      frame: { x: 0.36, y: 0.02 },
      light: { key: 0.7, rim: 1.7 },
    },
    // Scene 3 (hold) — a slow creep while the reveal text is on screen.
    revealHold: {
      model: { position: [0, 0, 0.1], rotation: [0, d(42), 0], scale: 1.04 },
      camera: { anchor: "head", position: [0.12, 0.02, 1.8], target: [0, -0.06, 0], fov: 26 },
      frame: { x: 0.36, y: 0.04 },
      light: { key: 0.6, rim: 1.9 },
    },
    // Scene 4 — back to centre, camera pulls out, full power pose. Like a film poster his head
    // and shoulders rise above the final title (the finale leaves room for them).
    final: {
      model: { position: [0, 0, 0], rotation: [0, d(0), 0], scale: 1 },
      camera: { anchor: "hips", position: [0, -0.05, 4.6], target: [0, 0.02, 0], fov: 30 },
      frame: { x: 0, y: 0.1 },
      light: { key: 0.75, rim: 1.35 },
    },
  },
  tablet: {
    hero: {
      model: { position: [0, 0, 0], rotation: [0, d(-24), 0], scale: 1 },
      camera: { anchor: "hips", position: [0, 0.05, 6.2], target: [0, 0.02, 0], fov: 30 },
      frame: { x: 0.34, y: 0 },
      light: { key: 1, rim: 1 },
    },
    threat: {
      model: { position: [0, 0, 0.15], rotation: [0, d(-4), 0], scale: 1.04 },
      camera: { anchor: "chest", position: [0, 0.08, 5], target: [0, 0.02, 0], fov: 28 },
      frame: { x: 0, y: 0 },
      light: { key: 0.85, rim: 1.25 },
    },
    reveal: {
      model: { position: [0, 0, 0.1], rotation: [0, d(30), 0], scale: 1.04 },
      camera: { anchor: "head", position: [0.12, 0.04, 2.5], target: [0, -0.06, 0], fov: 27 },
      frame: { x: 0.12, y: 0.3 },
      light: { key: 0.7, rim: 1.7 },
    },
    revealHold: {
      model: { position: [0, 0, 0.1], rotation: [0, d(38), 0], scale: 1.04 },
      camera: { anchor: "head", position: [0.08, 0.02, 2.25], target: [0, -0.06, 0], fov: 27 },
      frame: { x: 0.12, y: 0.32 },
      light: { key: 0.6, rim: 1.9 },
    },
    final: {
      model: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
      camera: { anchor: "hips", position: [0, -0.05, 5.6], target: [0, 0.02, 0], fov: 30 },
      frame: { x: 0, y: 0.12 },
      light: { key: 0.75, rim: 1.35 },
    },
  },
  // Phones: smaller figure kept in the upper half so the title and buttons stay clear.
  mobile: {
    hero: {
      model: { position: [0, 0, 0], rotation: [0, d(-18), 0], scale: 1 },
      camera: { anchor: "hips", position: [0, 0.05, 12.8], target: [0, 0.02, 0], fov: 32 },
      frame: { x: 0, y: 0.6 },
      light: { key: 1, rim: 1 },
    },
    threat: {
      model: { position: [0, 0, 0.15], rotation: [0, d(-4), 0], scale: 1.04 },
      camera: { anchor: "chest", position: [0, 0.08, 7], target: [0, 0.02, 0], fov: 30 },
      frame: { x: 0, y: 0.16 },
      light: { key: 0.85, rim: 1.25 },
    },
    reveal: {
      model: { position: [0, 0, 0.1], rotation: [0, d(28), 0], scale: 1.04 },
      camera: { anchor: "head", position: [0.08, 0.04, 2.5], target: [0, -0.06, 0], fov: 30 },
      frame: { x: 0, y: 0.46 },
      light: { key: 0.7, rim: 1.7 },
    },
    revealHold: {
      model: { position: [0, 0, 0.1], rotation: [0, d(36), 0], scale: 1.04 },
      camera: { anchor: "head", position: [0.05, 0.02, 2.3], target: [0, -0.06, 0], fov: 30 },
      frame: { x: 0, y: 0.48 },
      light: { key: 0.6, rim: 1.9 },
    },
    final: {
      model: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
      camera: { anchor: "hips", position: [0, -0.05, 6.4], target: [0, 0.02, 0], fov: 32 },
      frame: { x: 0, y: 0.16 },
      light: { key: 0.75, rim: 1.35 },
    },
  },
};

/** Base light intensities (multiplied by each pose's `light` values). */
export const LIGHTING = {
  ambient: { color: "#9fd3b8", intensity: 0.22 },
  key: { color: "#e4f1e9", intensity: 1.9, position: [3.5, 5, 6] as Vec3 },
  rimLeft: { color: "#00d084", intensity: 6, position: [-4.5, 3.2, -4] as Vec3 },
  rimRight: { color: "#2ee59d", intensity: 4, position: [4.5, 2.2, -3.5] as Vec3 },
  /** Low emerald bounce, as if lit by the fog beneath him. */
  bounce: { color: "#00a86b", intensity: 1.2, position: [0, 0.15, 2.2] as Vec3 },
  /** Strength of the reflections on the armour from the procedural environment. */
  environment: 0.55,
};

/** Idle motion layered on top of the scroll pose (disabled for reduced motion). */
export const IDLE = {
  floatAmplitude: 0.025,
  floatSpeed: 0.75,
  swayRadians: 0.025,
  cameraDrift: 0.05,
  /** How far the camera follows the pointer on desktop (world units). */
  mouse: { x: 0.22, y: 0.12 },
};

/** Lag between scroll and pose (seconds). Same role as ScrollTrigger's `scrub: n`. */
export const SCROLL_SMOOTHING = 0.85;
