"use client";

import { Environment, Lightformer, Sparkles, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Component,
  Suspense,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Box3,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector3,
  type DirectionalLight,
  type Group,
  type Material,
  type Mesh,
  type Object3D,
  type PerspectiveCamera,
  type PointLight,
  type SkinnedMesh,
  type Texture,
} from "three";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  BREAKPOINTS,
  IDLE,
  LIGHTING,
  MODEL_HEIGHT,
  SCENE_ORDER,
  SCENES,
  SCROLL_SMOOTHING,
  type Anchor,
  type Breakpoint,
  type ScenePose,
  type Vec3,
} from "./doom-config";
import { loadDoomModel } from "./model-loader";
import { stageFrame, stageStatus, stageVisibility } from "./stage-status";

/* ------------------------------------------------------------------ */
/*  Model measurement                                                  */
/* ------------------------------------------------------------------ */

type Rig = {
  /** Uniform scale that makes the figure MODEL_HEIGHT tall. */
  scale: number;
  /** Offset that puts the feet on y = 0 and the body on the vertical axis. */
  offset: Vec3;
  /** Normalised heights of skeletal landmarks, used to frame the camera. */
  anchors: Record<Anchor, number>;
};

function findBone(root: Object3D, pattern: RegExp) {
  const hits: Object3D[] = [];
  root.traverse((o) => {
    if ((o as Object3D & { isBone?: boolean }).isBone && pattern.test(o.name)) hits.push(o);
  });
  return hits[0];
}

/**
 * Measures the real skinned geometry (bind pose, bones applied) instead of assuming a size or
 * pivot. The source file is ~5.3 units tall, feet near y = 0, facing +Z, offset by Sketchfab
 * wrapper transforms — all of which this normalises away.
 */
function measureRig(scene: Object3D): Rig {
  scene.updateMatrixWorld(true);
  const box = new Box3().setFromObject(scene, true);
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const scale = MODEL_HEIGHT / size.y;
  const toLocal = (worldY: number) => (worldY - box.min.y) * scale;
  const boneY = (pattern: RegExp) => {
    const bone = findBone(scene, pattern);
    return bone ? toLocal(bone.getWorldPosition(new Vector3()).y) : null;
  };

  const head = boneY(/Head(?!Top)/i);
  const headTop = boneY(/HeadTop/i);
  const hips = boneY(/Hips/i);
  const chest = boneY(/Spine2/i);

  return {
    scale,
    offset: [-center.x * scale, -box.min.y * scale, -center.z * scale],
    anchors: {
      feet: 0,
      hips: hips ?? MODEL_HEIGHT * 0.55,
      chest: chest ?? MODEL_HEIGHT * 0.75,
      // Eye line: between the head joint and the top of the skull.
      head: head !== null && headTop !== null ? (head + headTop) / 2 : MODEL_HEIGHT * 0.93,
    },
  };
}

/**
 * The export ships with roughnessFactor 0 (which nullifies its roughness maps) and a mirror
 * clear-coat on every plate — it renders like wet plastic. Let the texture maps drive the
 * surface and keep only a restrained lacquer so the steel reads as worn metal.
 */
function prepareMaterials(scene: Object3D) {
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false; // skinned bounds come from the bind pose; never cull the hero
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of materials) {
      if (m.userData.doomPrepared) continue;
      m.userData.doomPrepared = true;
      if (m instanceof MeshStandardMaterial) {
        m.roughness = m.roughnessMap ? 1 : Math.max(m.roughness, 0.5);
        m.envMapIntensity = 1;
      }
      if (m instanceof MeshPhysicalMaterial) {
        m.clearcoat *= 0.25;
        m.clearcoatRoughness = Math.max(m.clearcoatRoughness, 0.35);
        m.specularIntensity *= 0.6;
      }
    }
  });
}

function disposeScene(scene: Object3D) {
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    (mesh as SkinnedMesh).skeleton?.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((m: Material) => {
      Object.values(m).forEach((v) => (v as Texture | null)?.isTexture && (v as Texture).dispose());
      m.dispose();
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Pose state                                                         */
/* ------------------------------------------------------------------ */

/** Flat numeric pose — the single object the master timeline animates. */
type Pose = {
  mx: number; my: number; mz: number;
  rx: number; ry: number; rz: number;
  s: number;
  cx: number; cy: number; cz: number;
  tx: number; ty: number; tz: number;
  fov: number; fx: number; fy: number;
  key: number; rim: number;
};

function flatten(p: ScenePose, rig: Rig): Pose {
  const [mx, my, mz] = p.model.position;
  const anchorY = rig.anchors[p.camera.anchor] * p.model.scale + my;
  return {
    mx, my, mz,
    rx: p.model.rotation[0], ry: p.model.rotation[1], rz: p.model.rotation[2],
    s: p.model.scale,
    cx: mx + p.camera.position[0], cy: anchorY + p.camera.position[1], cz: mz + p.camera.position[2],
    tx: mx + p.camera.target[0], ty: anchorY + p.camera.target[1], tz: mz + p.camera.target[2],
    fov: p.camera.fov, fx: p.frame.x, fy: p.frame.y,
    key: p.light.key, rim: p.light.rim,
  };
}

/** Reduced motion: cut between the three key compositions instead of travelling. */
function snapForReducedMotion(t: number) {
  if (t < 0.85) return 0;
  if (t <= 3) return 2;
  return 4;
}

/* ------------------------------------------------------------------ */
/*  Scroll director                                                    */
/* ------------------------------------------------------------------ */

/**
 * One paused GSAP timeline holds the whole sequence (hero → threat → reveal → hold → final,
 * one time unit per step). Three ScrollTriggers measure how far the reader is through the
 * hero, the pinned reveal chapter and the finale; their weighted progress is the timeline's
 * target time, eased towards with the same lag `scrub` would add. Scrolling up simply lowers
 * the target, so the sequence reverses on its own.
 */
function useScrollDirector(rig: Rig, pose: Pose) {
  useGSAP(
    () => {
      const hero = document.getElementById("top");
      const reveal = document.getElementById("reveal");
      const finale = document.getElementById("doomsday");
      if (!hero || !reveal || !finale) return;

      const mm = gsap.matchMedia();
      mm.add({ ...BREAKPOINTS, reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
        const c = context.conditions as Record<Breakpoint | "reduce", boolean>;
        const bp: Breakpoint = c.desktop ? "desktop" : c.tablet ? "tablet" : "mobile";
        const keys = SCENE_ORDER.map((k) => flatten(SCENES[bp][k], rig));

        Object.assign(pose, keys[0]);
        const tl = gsap.timeline({ paused: true, defaults: { duration: 1, ease: "sine.inOut" } });
        keys.slice(1).forEach((k, i) => tl.to(pose, { ...k }, i));

        // Scroll ranges → timeline spans: hero 0→1, reveal chapter 1→3, finale 3→4.
        const ranges = [
          { span: 1, trigger: hero, start: "top top", end: "bottom top" },
          { span: 2, trigger: reveal, start: "top top", end: "bottom bottom" },
          { span: 1, trigger: finale, start: "top bottom", end: "center center" },
        ];
        // Declared before the triggers exist: ScrollTrigger.create can fire onUpdate synchronously
        // (e.g. when the page loads already scrolled past a trigger), and that callback reads this.
        const segments: { span: number; st: ScrollTrigger }[] = [];
        for (const { span, ...range } of ranges) {
          segments.push({ span, st: ScrollTrigger.create({ ...range, onUpdate: () => sync(false) }) });
        }

        function sync(immediate: boolean) {
          const raw = segments.reduce((t, s) => t + s.st.progress * s.span, 0);
          const time = c.reduce ? snapForReducedMotion(raw) : raw;
          if (immediate || c.reduce) {
            gsap.killTweensOf(tl);
            tl.time(time);
          } else {
            gsap.to(tl, { time, duration: SCROLL_SMOOTHING, ease: "power3.out", overwrite: true });
          }
        }
        const onRefresh = () => sync(true);
        ScrollTrigger.addEventListener("refresh", onRefresh);
        sync(true);

        return () => {
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          gsap.killTweensOf(tl);
        };
      });
      return () => mm.revert();
    },
    { dependencies: [rig], revertOnUpdate: true },
  );
}

/* ------------------------------------------------------------------ */
/*  Figure                                                             */
/* ------------------------------------------------------------------ */

type FigureProps = {
  intro: RefObject<{ v: number }>;
  onReady: () => void;
};

function DoomFigure({ intro, onReady }: FigureProps) {
  // DoomStage started this download (with progress); suspend until it lands, then parse it.
  const { scene } = useGLTF(use(loadDoomModel()));
  const rig = useMemo(() => measureRig(scene), [scene]);
  const pose = useMemo(() => flatten(SCENES.desktop.hero, rig), [rig]);

  const pivot = useRef<Group>(null);
  const keyLight = useRef<DirectionalLight>(null);
  const rimLeft = useRef<DirectionalLight>(null);
  const rimRight = useRef<DirectionalLight>(null);
  const bounce = useRef<PointLight>(null);
  const look = useMemo(() => new Vector3(), []);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const motion = useRef({ ok: true });
  const setFrameloop = useThree((s) => s.setFrameloop);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const root = useThree((s) => s.scene);

  useScrollDirector(rig, pose);

  useLayoutEffect(() => {
    prepareMaterials(scene);
  }, [scene]);

  // Compile every shader before he is shown. compileAsync uses the parallel-compile extension where
  // available, so the first visible frame doesn't stall on shader compilation.
  useEffect(() => {
    let alive = true;
    gl.compileAsync(root, camera)
      .catch(() => undefined)
      .finally(() => {
        if (alive) onReady();
      });
    return () => {
      alive = false;
      disposeScene(scene);
    };
  }, [gl, root, camera, scene, onReady]);

  // Pause rendering entirely while the stage is scrolled out of view.
  useEffect(() => {
    const apply = (visible: boolean) => setFrameloop(visible ? "always" : "never");
    apply(stageVisibility.get());
    return stageVisibility.subscribe(apply);
  }, [setFrameloop]);

  // Subtle pointer parallax — desktop pointers only, never with reduced motion.
  useEffect(() => {
    const motionQuery = window.matchMedia(MOTION_OK);
    const fineQuery = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
    const sync = () => {
      motion.current.ok = motionQuery.matches;
    };
    const onMove = (e: PointerEvent) => {
      if (!fineQuery.matches || !motionQuery.matches) return;
      pointer.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    sync();
    motionQuery.addEventListener("change", sync);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      motionQuery.removeEventListener("change", sync);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useFrame((state, delta) => {
    const g = pivot.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const idle = motion.current.ok ? 1 : 0;
    const enter = intro.current.v;

    // Model: scroll pose + idle float + entrance rise.
    g.position.set(
      pose.mx,
      pose.my + Math.sin(t * IDLE.floatSpeed) * IDLE.floatAmplitude * idle - (1 - enter) * 0.22,
      pose.mz,
    );
    g.rotation.set(
      pose.rx,
      pose.ry + Math.sin(t * 0.37) * IDLE.swayRadians * idle - (1 - enter) * 0.3,
      pose.rz,
    );
    g.scale.setScalar(pose.s);

    // Camera: scroll pose + slow handheld drift + eased pointer follow.
    const p = pointer.current;
    const ease = 1 - Math.exp(-delta * 2.2);
    p.x += (p.tx - p.x) * ease;
    p.y += (p.ty - p.y) * ease;
    const cam = state.camera as PerspectiveCamera;
    cam.position.set(
      pose.cx + p.x * IDLE.mouse.x + Math.sin(t * 0.23) * IDLE.cameraDrift * idle,
      pose.cy + p.y * IDLE.mouse.y + Math.cos(t * 0.19) * IDLE.cameraDrift * 0.5 * idle,
      pose.cz,
    );
    look.set(pose.tx, pose.ty, pose.tz);
    cam.lookAt(look);
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
    // Lens shift: slide the image in screen space so composition is aspect-independent.
    cam.projectionMatrix.elements[8] = -pose.fx;
    cam.projectionMatrix.elements[9] = -(pose.fy + stageFrame.attachY);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

    // Lights rise out of darkness on entrance, then follow the scene's mood.
    if (keyLight.current) keyLight.current.intensity = LIGHTING.key.intensity * pose.key * enter;
    if (rimLeft.current) rimLeft.current.intensity = LIGHTING.rimLeft.intensity * pose.rim * enter;
    if (rimRight.current) rimRight.current.intensity = LIGHTING.rimRight.intensity * pose.rim * enter;
    if (bounce.current) bounce.current.intensity = LIGHTING.bounce.intensity * pose.rim * enter;
  });

  return (
    <>
      <directionalLight ref={keyLight} color={LIGHTING.key.color} position={LIGHTING.key.position} />
      <directionalLight ref={rimLeft} color={LIGHTING.rimLeft.color} position={LIGHTING.rimLeft.position} />
      <directionalLight ref={rimRight} color={LIGHTING.rimRight.color} position={LIGHTING.rimRight.position} />
      <pointLight ref={bounce} color={LIGHTING.bounce.color} position={LIGHTING.bounce.position} distance={6} decay={1.5} />
      <group ref={pivot}>
        <group scale={rig.scale} position={rig.offset}>
          <primitive object={scene} />
        </group>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Canvas + loader                                                    */
/* ------------------------------------------------------------------ */

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("[DoctorDoomScene] 3D stage disabled:", error);
    stageStatus.set("error");
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Client-only WebGL stage (import with `next/dynamic`, `ssr: false`). Fills its parent, which
 * DoomStage keeps fixed behind the page copy and clipped to the sections that feature him.
 */
export default function DoctorDoomScene() {
  const [ready, setReady] = useState(false);
  const [compact] = useState(() => window.matchMedia(BREAKPOINTS.mobile).matches);
  const [motionOk] = useState(() => window.matchMedia(MOTION_OK).matches);
  const fadeRef = useRef<HTMLDivElement>(null);
  const intro = useRef({ v: 0 });

  const handleReady = useCallback(() => {
    setReady(true);
    stageStatus.set("ready");
  }, []);

  // Entrance: fade the canvas in over the poster frame and raise him out of the dark. The scene only
  // mounts after the startup loader has lifted, so he can rise as soon as he is ready.
  useGSAP(
    () => {
      if (!ready) return;
      if (!motionOk) {
        intro.current.v = 1;
        gsap.to(fadeRef.current, { opacity: 1, duration: 0.4 });
        return;
      }
      gsap.to(fadeRef.current, { opacity: 1, duration: 2.2, delay: 0.1, ease: "power2.out" });
      gsap.to(intro.current, { v: 1, duration: 3.2, delay: 0.1, ease: "power3.out" });
    },
    { dependencies: [ready, motionOk] },
  );

  return (
    <>
      <div ref={fadeRef} className="absolute inset-0 opacity-0">
        <SceneBoundary>
          <Canvas
            // Pixel-ratio cap: the figure sits under grades and fog, so extra pixels buy little.
            // Phones keep 1.5 because they render without MSAA; the lighter phone model pays for it.
            dpr={[1, compact ? 1.5 : 1.75]}
            gl={{ antialias: !compact, alpha: true, powerPreference: "high-performance" }}
            camera={{ fov: 30, near: 0.1, far: 60, position: [0, 1.2, 7] }}
            style={{ pointerEvents: "none" }}
          >
            <ambientLight color={LIGHTING.ambient.color} intensity={LIGHTING.ambient.intensity} />
            <Suspense fallback={null}>
              <DoomFigure intro={intro} onReady={handleReady} />
              {/* Procedural studio — no HDR download. Reflections only, never shown. */}
              <Environment resolution={compact ? 64 : 128} frames={1} environmentIntensity={LIGHTING.environment}>
                <Lightformer form="rect" intensity={1.6} color="#e8f5ee" position={[3, 4, 5]} scale={[4, 2, 1]} target={[0, 1, 0]} />
                <Lightformer form="rect" intensity={4} color="#00a86b" position={[-4, 1.5, -3]} scale={[1, 6, 1]} target={[0, 1, 0]} />
                <Lightformer form="rect" intensity={3} color="#2ee59d" position={[4, 1, -3]} scale={[1, 5, 1]} target={[0, 1, 0]} />
                <Lightformer form="ring" intensity={0.6} color="#164e3b" position={[0, 6, 0]} scale={5} target={[0, 0, 0]} />
              </Environment>
              <Sparkles
                count={compact ? 16 : 40}
                scale={[3.4, 2.6, 2.4]}
                position={[0, 1.25, 0]}
                size={compact ? 2 : 2.6}
                speed={motionOk ? 0.25 : 0}
                opacity={0.5}
                noise={0.6}
                color="#2ee59d"
              />
            </Suspense>
          </Canvas>
        </SceneBoundary>
      </div>
    </>
  );
}
