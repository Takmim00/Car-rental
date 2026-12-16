"use client";

import { useEffect, useRef, useState } from "react";

type StudioAngleKey = "front" | "profile" | "cockpit";

const STUDIO_ANGLES: Record<
  StudioAngleKey,
  { label: string; src: string; alt: string; deg: number }
> = {
  front: {
    label: "3/4 Front",
    src: "/images/studio/gt-coupe-hero.jpg",
    alt: "Unbranded silver-graphite grand tourer coupe in private concrete garage",
    deg: 38,
  },
  profile: {
    label: "Profile",
    src: "/images/studio/suv-monolith-hero.jpg",
    alt: "Unbranded charcoal-slate shooting brake side profile in concrete studio",
    deg: 92,
  },
  cockpit: {
    label: "Cockpit",
    src: "/images/studio/gt-cockpit-detail.jpg",
    alt: "Unbranded luxury grand tourer cockpit with brushed aluminum controls",
    deg: 180,
  },
};

/**
 * Hero 3D & Studio Stage:
 * - Always renders an immediate high-priority poster image for fast LCP (< 2.5s) and zero CLS.
 * - On capable devices without reduced-motion, lazy-loads Three.js + Meshopt-compressed GLB
 *   after first paint and couples rotation + camera angle to GSAP ScrollTrigger (no scroll hijacking).
 */
export default function Hero3DStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [activeAngle, setActiveAngle] = useState<StudioAngleKey>("front");
  const [orbitDeg, setOrbitDeg] = useState<number>(38);
  const [threeActive, setThreeActive] = useState<boolean>(false);
  const [staticFallback, setStaticFallback] = useState<boolean>(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowHardware =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    if (prefersReduced || lowHardware) {
      setStaticFallback(true);
      return;
    }

    let cancelled = false;
    let cleanupFn: (() => void) | undefined;

    const initThreeStage = async () => {
      const host = canvasHostRef.current;
      const triggerEl = stageRef.current;
      if (!host || !triggerEl || cancelled) return;

      // Probe WebGL support safely
      const testCanvas = document.createElement("canvas");
      const hasWebGL = Boolean(
        testCanvas.getContext("webgl2") || testCanvas.getContext("webgl")
      );
      if (!hasWebGL) {
        setStaticFallback(true);
        return;
      }

      try {
        const [
          THREE,
          { GLTFLoader },
          { MeshoptDecoder },
          { RoomEnvironment },
          gsapModule,
          scrollTriggerModule,
        ] = await Promise.all([
          import("three"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/libs/meshopt_decoder.module.js"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);

        if (cancelled) return;

        const gsap = gsapModule.default;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const width = host.clientWidth || 1280;
        const height = host.clientHeight || 680;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
        camera.position.set(3.8, 1.38, 4.9);
        camera.lookAt(-0.4, 0.45, 0);

        // Soft studio lighting matching nocturnal concrete garage
        const ambient = new THREE.AmbientLight(0xf4f2ee, 0.35);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(2.5, 6.0, 3.5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xc8452d, 0.8);
        rimLight.position.set(-4.5, 2.2, -3.5);
        scene.add(rimLight);

        // Ground disc for subtle nocturnal reflection
        const ground = new THREE.Mesh(
          new THREE.CircleGeometry(7.5, 48),
          new THREE.MeshStandardMaterial({
            color: 0x0d0e10,
            roughness: 0.72,
            metalness: 0.25,
          })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.02;
        scene.add(ground);

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);

        const carPivot = new THREE.Group();
        scene.add(carPivot);

        loader.load(
          "/models/car-concept.glb",
          (gltf) => {
            if (cancelled) return;

            const model = gltf.scene;
            model.traverse((node) => {
              if (/logo|khronos|commerce|badge|plate|license/i.test(node.name)) {
                node.visible = false;
              }
            });

            // Center & scale consistently, biased right so left headline stays crisp
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 3.85 / maxDim;
            model.scale.setScalar(scale);
            model.position.set(
              -center.x * scale + 0.85,
              -box.min.y * scale,
              -center.z * scale
            );

            carPivot.add(model);
            carPivot.rotation.y = THREE.MathUtils.degToRad(38);

            const renderFrame = () => {
              renderer.render(scene, camera);
            };
            renderFrame();
            setThreeActive(true);

            // Couple 3D orbit & camera angle cleanly to page scroll (zero scroll hijacking)
            const animState = { deg: 38, camY: 1.38, camZ: 4.9 };
            const tween = gsap.to(animState, {
              deg: 218,
              camY: 1.72,
              camZ: 4.45,
              ease: "none",
              scrollTrigger: {
                trigger: triggerEl,
                start: "top top",
                end: "bottom top",
                scrub: 0.5,
                onUpdate: () => {
                  carPivot.rotation.y = THREE.MathUtils.degToRad(animState.deg);
                  camera.position.set(3.8, animState.camY, animState.camZ);
                  camera.lookAt(-0.4, 0.45, 0);
                  renderFrame();
                  setOrbitDeg(Math.round(animState.deg));
                },
              },
            });

            const handleResize = () => {
              if (!host) return;
              const w = host.clientWidth || 1280;
              const h = host.clientHeight || 680;
              camera.aspect = w / h;
              camera.updateProjectionMatrix();
              renderer.setSize(w, h);
              renderFrame();
            };

            window.addEventListener("resize", handleResize);

            cleanupFn = () => {
              window.removeEventListener("resize", handleResize);
              tween.scrollTrigger?.kill();
              tween.kill();
              pmrem.dispose();
              envTex.dispose();
              renderer.dispose();
              host.innerHTML = "";
            };
          },
          undefined,
          () => {
            if (!cancelled) setStaticFallback(true);
          }
        );
      } catch {
        if (!cancelled) setStaticFallback(true);
      }
    };

    const win = typeof window !== "undefined" ? window : undefined;
    const scheduleId =
      win && "requestIdleCallback" in win
        ? (
            win as Window & { requestIdleCallback: (cb: () => void) => number }
          ).requestIdleCallback(() => {
            void initThreeStage();
          })
        : globalThis.setTimeout(() => {
            void initThreeStage();
          }, 250);

    return () => {
      cancelled = true;
      if (win && "cancelIdleCallback" in win && typeof scheduleId === "number") {
        try {
          (
            win as Window & { cancelIdleCallback: (id: number) => void }
          ).cancelIdleCallback(scheduleId);
        } catch {
          globalThis.clearTimeout(scheduleId);
        }
      } else {
        globalThis.clearTimeout(scheduleId);
      }
      cleanupFn?.();
    };
  }, []);

  const currentPoster = STUDIO_ANGLES[activeAngle];

  return (
    <div ref={stageRef} className="relative h-full w-full overflow-hidden">
      {/* Immediate High-Priority Poster (guarantees fast LCP & CLS = 0) */}
      <img
        src={currentPoster.src}
        alt={currentPoster.alt}
        fetchPriority="high"
        className={`absolute inset-0 h-full w-full object-cover object-[center_55%] transition-opacity duration-700 ${
          threeActive ? "opacity-25" : "opacity-100"
        }`}
      />

      {/* Lazy Three.js 3D Canvas Overlay */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          threeActive ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Nocturne Readability Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D0E10]/90 via-[#0D0E10]/45 to-[#0D0E10]/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0E10]/45 via-transparent to-[#0D0E10]/95"
      />

      {/* Subtle 1px Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden grid-cols-4 lg:grid"
      >
        <div className="border-r border-white/[0.06]" />
        <div className="border-r border-white/[0.06]" />
        <div className="border-r border-white/[0.06]" />
        <div />
      </div>

      {/* Top HUD Telemetry & Static Angle Switcher */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-8">
        <div className="inline-flex items-center gap-2.5 border border-[#25282E] bg-[#15171A]/95 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A6ABB4]">
          <span className="h-1.5 w-1.5 rounded-full bg-ember" />
          <span>
            {threeActive
              ? `3D Stage · ${orbitDeg}° Scroll Orbit`
              : staticFallback
                ? `Studio Stage · ${currentPoster.deg}° Angle`
                : "Studio Stage · Initializing 3D"}
          </span>
        </div>

        {!threeActive && (
          <div
            role="group"
            aria-label="Studio camera angles"
            className="inline-flex border border-[#25282E] bg-[#15171A]"
          >
            {(Object.keys(STUDIO_ANGLES) as StudioAngleKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveAngle(key)}
                className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  activeAngle === key
                    ? "bg-[#F4F2EE] font-medium text-[#0D0E10]"
                    : "text-[#A6ABB4] hover:text-[#F4F2EE]"
                }`}
              >
                {STUDIO_ANGLES[key].label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
