# Avengers: Doomsday — Fan Experience

An unofficial, fan-made cinematic website built with Next.js 16 (App Router), TypeScript,
Tailwind CSS v4, GSAP + ScrollTrigger, Framer Motion, Lenis, Lucide icons and a scroll-driven
3D Doctor Doom (Three.js + React Three Fiber + drei).

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build && npm start
npm run optimize:model   # rebuild public/models/doctor-doom.glb from the source GLB
```

## Structure

```
src/
  app/                 layout (fonts, metadata), page, globals.css (tokens, keyframes), icon, OG image
  assets/images/       optimized artwork (2560px max, statically imported → automatic blur placeholders)
  components/
    providers/         SmoothScrollProvider — Lenis driven by GSAP's ticker, scrollTo/lock API, MotionConfig
    layout/            Navbar, Footer, ToneBackdrop (black ↔ green page tint), IntroLoader (startup loader)
    sections/          Hero, Story, Interlude (pinned), Characters + CharacterCard, Visions, Multiverse, Finale, Countdown
    three/             DoctorDoomScene (Canvas, model, lights, scroll director), DoomStage (fixed, clipped
                       layer, deferred start), model-loader (GLB download with byte progress), doom-config
                       (every pose/camera/light value), summoning loader, status store
    ui/                CinematicButton, ScrollLink, TitleText, SoundToggle, Particles (canvas), Fog/Grain, Sigil
  data/characters.ts   character copy, dossiers and portrait assignments
  lib/                 gsap registration, site constants (nav, release date), intro + sound stores, utils
scripts/               optimize-model-mobile.mjs (phone-weight GLB)
```

## Customising

- **Character art** — Doctor Strange and Thor ship with animated SVG sigils marked “Art pending”.
  Drop an image into `src/assets/images/`, import it in `src/data/characters.ts` and set `image`
  (plus `imageAlt` / `imagePosition`).
- **Release date** — `RELEASE_DATE_ISO` in `src/lib/site.ts` drives the countdown.
- **Production URL** — set `NEXT_PUBLIC_SITE_URL` so Open Graph images resolve to your domain.

## Design rules

The site follows the frontend-design skill (`.agents/skills/frontend-design`). Keep to these when adding
sections, so it doesn't drift back to template defaults:

- **One bold thing**: the cast-metal title lockup and the 3D Doom. Everything around them stays quiet.
- **Type**: AVENGEANCE (`font-display`) for headings, **Saira** for all body and interface text. Labels and
  buttons are sentence case with no letter-spacing. No all-caps labels above headings.
- **Colour**: ink, forest, moss and mist carry the page; `gunmetal` (#8fa39a) is for secondary text.
  Emerald marks interactive elements, status and the title rims only. No decorative glow blobs.
- **No template chrome**: no chapter labels, middle-dot meta strings, fake numbering (01 / 02) or
  arrows appended to links. Headings are one colour, with no single accented word.
- **Motion**: the hero intro and the scroll-driven set pieces (3D scenes, interlude, filmstrip, portal)
  only. No fade-up on every block; hover only where it reveals something (the character dossiers).
- **Copy**: plain and specific to Doom's world, active voice, no trailer clichés.

## Title typography

- **Font**: every `font-display` heading uses **AVENGEANCE Heroic Avenger** (bold cut). It loads with
  `next/font/local` from `src/assets/fonts/` in `src/app/layout.tsx`.
  - The face is scaled with `size-adjust: 78%` to sit on the site's type scale.
  - Its ascent and descent are widened so masked line reveals don't clip the letter tops.
  - Only verified letterforms are mapped: letters, digits and `! " & ' , - . : ; ? @ _`. Characters the
    font draws as dingbats (`% / # ( ) · —` and others) fall back to Saira automatically.
  - Lowercase renders as small caps.
- **Effects**: `<TitleText>` (`src/components/ui/title-text.tsx`, styles under `.tt` in
  `src/app/globals.css`), modelled on the film's logo. It stacks copies of the text in one grid cell:
  - a dark extrusion with stepped depth;
  - a chamfered rim lit from the top-left, which fades to deep green;
  - a bevel highlight;
  - a textured face. Only the face is read by screen readers.

  Variants:
  - `steel` (default): the gunmetal AVENGERS letters.
  - `plate`: the wide, slanted DOOMSDAY plate. It uses **Saira** (Google Fonts, OFL), italic, black
    weight, widest width, with dark-green and silver edges.

  Options:
  - `glow` adds the green halo. Use it only outside `overflow-hidden` masks.
  - `compact` thins the edges for small text such as the wordmarks.
  - Use `title-bar` for the bevelled metal bars around the plate.
  - Depth is measured in em, so it scales with the text.
- **Single-element fallback**: the `text-metal` utility, for text that can't be layered
  (e.g. the integrity number GSAP rewrites). It uses `filter`, so wrap it rather than animating
  its filter.
- **Licence**: AVENGEANCE is a **personal-use** font (see `src/assets/fonts/PersonalUseEULA_AVENGEANCE.txt`).
  Personal, non-commercial websites are allowed. Any commercial use, or giving the font files to
  third parties, needs a licence from The Fontry.

## 3D Doctor Doom

- **Model files**: the original (44 MB) stays at `src/assets/victor_von_doom.glb`. The site loads one of
  two optimised copies, both with meshopt-compressed geometry and no mesh simplification:
  - `public/models/doctor-doom.glb` (5.3 MB) for desktop: WebP textures at 2048px max.
  - `public/models/doctor-doom-mobile.glb` (3.2 MB) for phones and touch tablets: 1024px textures and no
    clearcoat or specular layers, so 15 textures instead of 22, about half the GPU memory, and the
    cheaper standard shader.

  Re-create both with `npm run optimize:model`. To swap models, replace the files or change
  `DOOM_MODEL_URL` / `DOOM_MODEL_URL_MOBILE` in `src/components/three/doom-config.ts`.
- **Loading**: nothing 3D loads at startup. The startup loader (`IntroLoader`) waits for the page, fonts
  and hero image, then lifts. About 1.4s later, once the browser is idle and a section featuring him is
  within a screen of view, `DoomStage` loads the three.js chunk and downloads the model with real byte
  progress (`model-loader.ts`, shown in the "Summoning Doom" loader). Shaders compile with
  `compileAsync` before he fades in. Until then the hero shows its painted poster frame. Pixel ratio is
  capped at 1.75 on desktop and 1.5 on phones.
- **What the model is**: a Mixamo-rigged skinned mesh (131 joints, ~95k triangles) with **no animation
  clips**. It stands in a fixed pose and faces +Z. On load it is measured from its real geometry,
  scaled to 2 units tall, set with feet on the floor and centred. Head, chest and hip heights come from
  its bones so the camera can frame them.
- **How the scroll works**: one paused GSAP timeline animates a single pose object through five
  keyframes: hero, threat, reveal, reveal hold and final. Scroll progress through three ranges sets the
  timeline position: the hero (0→1), the pinned `#reveal` chapter (1→3) and the finale's entrance
  (3→4). The timeline eases towards that position with `SCROLL_SMOOTHING` lag, so scrolling up plays it
  in reverse. Each frame, the render loop applies the pose to the model and camera, then adds the idle
  float, slow camera drift and desktop pointer parallax.
- **Layering**: one fixed canvas (`DoomStage`, z-index 1) sits between each 3D section's backdrop
  (z-0) and its copy (z-10). Every frame it is clipped to the hero and reveal chapter, or to the finale,
  and it stops rendering while neither is on screen.
- **Adjusting**: edit `src/components/three/doom-config.ts`.
  - `SCENES[breakpoint][scene]` holds `model.position/rotation/scale` and `camera.position/target/fov`
    (relative to a skeleton `anchor`).
  - It also holds `frame`, a screen-space lens shift that puts him left, right or centre without
    changing perspective, and `light` multipliers.
  - `LIGHTING`, `IDLE` (float, sway, pointer follow) and `SCROLL_SMOOTHING` cover the rest.
- **Fallbacks**: without WebGL, or if the model fails to load, the 3D layer is removed and the reveal
  chapter shows the static mask artwork. With reduced motion, he cuts between three key shots instead of
  travelling, and idle and pointer motion are off.
- **Credit**: the footer credits "Victor von Doom" by Little Cammie (Sketchfab), CC BY 4.0, as the license requires.

## Motion & accessibility

All GSAP work runs inside `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`; Lenis is
skipped, Framer Motion follows the user setting, CSS animations are neutralised, the startup loader is
skipped, and every section renders in its final, readable state when motion is reduced.

Sound (`src/lib/sound.ts`) never plays before the visitor clicks, taps or presses a key; the first such
gesture unlocks it. The mute toggle sits beside the countdown, and the choice is remembered. Open dossiers close on Esc or a tap outside the card.

## Disclaimer

Not affiliated with or endorsed by Marvel Studios or The Walt Disney Company. All characters, names,
logos and imagery belong to their respective owners.
