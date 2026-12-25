"use client";

import { Move3d } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CAR_PAINT_PRESETS,
  createAutomotiveStudioEnv,
  createShowroomFloor,
  disposeObject3D,
  loadRealisticFerrari,
  type CarPaintId,
  type LoadedFerrariCar,
  type ThreeModule,
} from "@/lib/three-car-studio";
import { useTheme } from "@/providers/ThemeProvider";

type CameraPresetKey = "hero" | "front" | "profile" | "rear";

interface CameraPresetConfig {
  label: string;
  deg: number;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  posterSrc: string;
  posterAlt: string;
}

// ferrari.glb local forward nose faces -Z, rear taillights face +Z.
const CAMERA_PRESETS: Record<CameraPresetKey, CameraPresetConfig> = {
  hero: {
    label: "3/4 Hero",
    deg: 146,
    camPos: [0.0, 1.32, 6.2],
    lookAt: [-0.35, 0.08, 0.0],
    posterSrc: "/images/studio/gt-coupe-hero.jpg",
    posterAlt: "Unbranded silver-graphite grand tourer coupe in private concrete garage",
  },
  front: {
    label: "Front Low",
    deg: 180,
    camPos: [0.0, 0.98, 5.8],
    lookAt: [-0.15, 0.06, 0.0],
    posterSrc: "/images/studio/gt-coupe-hero.jpg",
    posterAlt: "Low front perspective of grand tourer in studio",
  },
  profile: {
    label: "Profile",
    deg: 90,
    camPos: [0.0, 1.18, 6.1],
    lookAt: [0.0, 0.08, 0.0],
    posterSrc: "/images/studio/suv-monolith-hero.jpg",
    posterAlt: "Side profile silhouette of performance vehicle in studio",
  },
  rear: {
    label: "Rear",
    deg: -36,
    camPos: [0.0, 1.32, 6.1],
    lookAt: [-0.25, 0.08, 0.0],
    posterSrc: "/images/studio/gt-cockpit-detail.jpg",
    posterAlt: "Rear three-quarter angle in studio garage",
  },
};

const PRESET_KEYS = Object.keys(CAMERA_PRESETS) as CameraPresetKey[];

/**
 * Photorealistic Hero 3D Automotive Showroom Stage supporting Nocturne (dark) & Porcelain Day (light).
 */
export default function Hero3DStage() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const carRef = useRef<LoadedFerrariCar | null>(null);
  const applyPresetRef = useRef<((key: CameraPresetKey) => void) | null>(null);
  const applyThemeRef = useRef<((nextMode: "dark" | "light") => void) | null>(null);
  const themeRef = useRef<"dark" | "light">(theme);

  const [activePreset, setActivePreset] = useState<CameraPresetKey>("hero");
  const [paintId, setPaintId] = useState<CarPaintId>("rosso");
  const [orbitDeg, setOrbitDeg] = useState<number>(CAMERA_PRESETS.hero.deg);
  const [threeActive, setThreeActive] = useState<boolean>(false);
  const [staticFallback, setStaticFallback] = useState<boolean>(false);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeRef.current?.(theme);
  }, [theme]);

  const handleSelectPaint = (nextId: CarPaintId) => {
    setPaintId(nextId);
    carRef.current?.setPaint(nextId);
  };

  const handleSelectPreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    applyPresetRef.current?.(key);
  };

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

      const testCanvas = document.createElement("canvas");
      const hasWebGL = Boolean(
        testCanvas.getContext("webgl2") || testCanvas.getContext("webgl")
      );
      if (!hasWebGL) {
        setStaticFallback(true);
        return;
      }

      try {
        const [THREE, gsapModule, scrollTriggerModule] = await Promise.all([
          import("three"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);

        if (cancelled) return;

        const gsap = gsapModule.default;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const getLayoutBias = (viewportWidth: number) => {
          if (viewportWidth >= 1024) return { xOffset: 0.72, lookX: -0.35, lookYOffset: -0.26, fov: 31, zBoost: 0 };
          if (viewportWidth >= 640) return { xOffset: 0.15, lookX: 0, lookYOffset: -0.36, fov: 34, zBoost: 0.75 };
          return { xOffset: 0, lookX: 0, lookYOffset: -0.46, fov: 38, zBoost: 1.9 };
        };

        const width = host.clientWidth || 1280;
        const height = host.clientHeight || 720;
        let bias = getLayoutBias(width);

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        let studioEnv = createAutomotiveStudioEnv(THREE, renderer, themeRef.current);
        scene.environment = studioEnv.envMap;

        const heroCam = CAMERA_PRESETS.hero;
        const camera = new THREE.PerspectiveCamera(bias.fov, width / height, 0.1, 100);
        camera.position.set(heroCam.camPos[0], heroCam.camPos[1], heroCam.camPos[2] + bias.zBoost);
        camera.lookAt(bias.lookX, heroCam.lookAt[1], heroCam.lookAt[2]);

        const ambient = new THREE.AmbientLight(0xf4f2ee, themeRef.current === "light" ? 0.58 : 0.24);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xfffaf2, themeRef.current === "light" ? 2.0 : 1.8);
        keyLight.position.set(3.2, 6.2, 4.4);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xc8d8ff, themeRef.current === "light" ? 0.9 : 0.7);
        fillLight.position.set(-5.2, 2.8, 2.6);
        scene.add(fillLight);

        const emberRim = new THREE.DirectionalLight(0xc8452d, themeRef.current === "light" ? 0.12 : 0.28);
        emberRim.position.set(-6.0, 3.0, -7.0);
        scene.add(emberRim);

        let floor = createShowroomFloor(THREE, themeRef.current);
        scene.add(floor);

        // Reactively swap studio environment + showroom floor when theme switches
        applyThemeRef.current = (nextMode: "dark" | "light") => {
          const prevEnv = studioEnv;
          studioEnv = createAutomotiveStudioEnv(THREE as ThreeModule, renderer, nextMode);
          scene.environment = studioEnv.envMap;
          prevEnv.dispose();

          scene.remove(floor);
          disposeObject3D(floor);
          floor = createShowroomFloor(THREE as ThreeModule, nextMode);
          scene.add(floor);

          ambient.intensity = nextMode === "light" ? 0.58 : 0.24;
          keyLight.intensity = nextMode === "light" ? 2.0 : 1.8;
          fillLight.intensity = nextMode === "light" ? 0.9 : 0.7;
          emberRim.intensity = nextMode === "light" ? 0.12 : 0.28;
          renderer.toneMappingExposure = nextMode === "light" ? 1.04 : 1.12;
        };

        const carPivot = new THREE.Group();
        carPivot.position.x = bias.xOffset;
        scene.add(carPivot);

        const loadedCar = await loadRealisticFerrari(THREE, {
          paintId: "rosso",
        });

        if (cancelled) {
          loadedCar.dispose();
          disposeObject3D(floor);
          studioEnv.dispose();
          renderer.dispose();
          return;
        }

        carRef.current = loadedCar;
        carPivot.add(loadedCar.carGroup);

        const box = new THREE.Box3().setFromObject(loadedCar.carGroup);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 4.25 / maxDim;
        loadedCar.carGroup.scale.setScalar(scale);

        const state = {
          baseDeg: heroCam.deg,
          scrollDegOffset: 0,
          dragDegOffset: 0,
          camX: heroCam.camPos[0],
          camY: heroCam.camPos[1],
          camZ: heroCam.camPos[2] + bias.zBoost,
          lookY: heroCam.lookAt[1],
          lookZ: heroCam.lookAt[2],
          wheelAngle: 0,
        };

        let smoothedDeg = state.baseDeg;
        let isDragging = false;
        let dragStartX = 0;
        let dragStartOffset = 0;
        let lastHudDeg = Math.round(Math.abs(smoothedDeg));
        let rafId = 0;

        const renderScene = () => {
          const targetDeg = state.baseDeg + state.dragDegOffset + state.scrollDegOffset;
          const delta = targetDeg - smoothedDeg;
          smoothedDeg += delta * 0.1;

          carPivot.rotation.y = THREE.MathUtils.degToRad(smoothedDeg);

          if (Math.abs(delta) > 0.02) {
            state.wheelAngle += delta * 0.02;
            for (const wheel of loadedCar.wheels) {
              wheel.rotation.x = state.wheelAngle;
            }
          }

          camera.position.set(state.camX, state.camY, state.camZ);
          camera.lookAt(bias.lookX, state.lookY + bias.lookYOffset, state.lookZ);
          renderer.render(scene, camera);

          const normalized = ((Math.round(smoothedDeg) % 360) + 360) % 360;
          if (normalized !== lastHudDeg) {
            lastHudDeg = normalized;
            setOrbitDeg(normalized);
          }

          rafId = window.requestAnimationFrame(renderScene);
        };

        carPivot.rotation.y = THREE.MathUtils.degToRad(state.baseDeg);
        renderer.render(scene, camera);
        setThreeActive(true);
        rafId = window.requestAnimationFrame(renderScene);

        let presetTween: ReturnType<typeof gsap.to> | null = null;
        applyPresetRef.current = (key: CameraPresetKey) => {
          const preset = CAMERA_PRESETS[key];
          presetTween?.kill();
          state.dragDegOffset = 0;
          presetTween = gsap.to(state, {
            baseDeg: preset.deg,
            camX: preset.camPos[0],
            camY: preset.camPos[1],
            camZ: preset.camPos[2] + bias.zBoost,
            lookY: preset.lookAt[1],
            lookZ: preset.lookAt[2],
            duration: 0.85,
            ease: "power3.out",
          });
        };

        const scrollTween = gsap.to(state, {
          scrollDegOffset: 42,
          camY: 1.56,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        const dom = renderer.domElement;
        dom.style.cursor = "grab";

        const onPointerDown = (e: PointerEvent) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          isDragging = true;
          dragStartX = e.clientX;
          dragStartOffset = state.dragDegOffset;
          dom.style.cursor = "grabbing";
          dom.setPointerCapture?.(e.pointerId);
        };

        const onPointerMove = (e: PointerEvent) => {
          if (!isDragging) return;
          const dx = e.clientX - dragStartX;
          state.dragDegOffset = dragStartOffset + dx * 0.35;
        };

        const onPointerUp = (e: PointerEvent) => {
          if (!isDragging) return;
          isDragging = false;
          dom.style.cursor = "grab";
          try {
            dom.releasePointerCapture?.(e.pointerId);
          } catch {
            // ignore
          }
        };

        dom.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);

        const handleResize = () => {
          if (!host) return;
          const nw = host.clientWidth || 1280;
          const nh = host.clientHeight || 720;
          bias = getLayoutBias(nw);
          carPivot.position.x = bias.xOffset;
          camera.fov = bias.fov;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };

        window.addEventListener("resize", handleResize);

        cleanupFn = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("resize", handleResize);
          dom.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          presetTween?.kill();
          scrollTween.scrollTrigger?.kill();
          scrollTween.kill();
          applyPresetRef.current = null;
          applyThemeRef.current = null;
          carRef.current = null;
          loadedCar.dispose();
          disposeObject3D(floor);
          studioEnv.dispose();
          renderer.dispose();
          host.innerHTML = "";
        };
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
          }, 200);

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

  const currentPreset = CAMERA_PRESETS[activePreset];

  return (
    <div
      ref={stageRef}
      className={`relative h-full w-full overflow-hidden transition-colors duration-300 ${
        isLight ? "bg-[#ECE8DF]" : "bg-[#0D0E10]"
      }`}
    >
      {/* Immediate High-Priority Studio Poster (fast LCP, zero CLS) */}
      <img
        src={currentPreset.posterSrc}
        alt={currentPreset.posterAlt}
        fetchPriority="high"
        className={`absolute inset-0 h-full w-full object-cover object-[center_58%] transition-opacity duration-700 ${
          threeActive ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Ambient Studio Radial Spotlight Behind Car */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(65% 58% at 64% 48%, rgba(255, 255, 255, 0.85) 0%, rgba(185, 56, 32, 0.05) 45%, rgba(236, 232, 223, 0) 74%)"
            : "radial-gradient(65% 58% at 64% 48%, rgba(220, 228, 244, 0.14) 0%, rgba(200, 69, 45, 0.06) 38%, rgba(13, 14, 16, 0) 72%)",
        }}
      />

      {/* Photorealistic Three.js Showroom Canvas */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className={`absolute inset-0 z-[1] transition-opacity duration-700 ${
          threeActive ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Theme-Adaptive Readability Scrims */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r ${
          isLight
            ? "from-[#ECE8DF]/92 via-[#ECE8DF]/35 to-transparent"
            : "from-[#0D0E10]/88 via-[#0D0E10]/25 to-transparent"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b ${
          isLight
            ? "from-[#ECE8DF]/55 via-transparent via-45% to-[#ECE8DF]/92"
            : "from-[#0D0E10]/55 via-transparent via-45% to-[#0D0E10]/96"
        }`}
      />

      {/* Subtle 1px Architectural Grid Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] hidden grid-cols-4 lg:grid"
      >
        <div
          className={`border-r ${
            isLight ? "border-[#121418]/[0.06]" : "border-white/[0.05]"
          }`}
        />
        <div
          className={`border-r ${
            isLight ? "border-[#121418]/[0.06]" : "border-white/[0.05]"
          }`}
        />
        <div
          className={`border-r ${
            isLight ? "border-[#121418]/[0.06]" : "border-white/[0.05]"
          }`}
        />
        <div />
      </div>

      {/* Top Showroom HUD: Telemetry + Camera Presets + Paint Swatches */}
      <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-8 sm:pt-6">
        <div
          className={`pointer-events-auto inline-flex items-center gap-2.5 border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-md transition-colors ${
            isLight
              ? "border-[#D5CEC2] bg-white/88 text-[#2F3542]"
              : "border-[#2A2E37] bg-[#121418]/85 text-[#C8CDD6]"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-ember" />
          <span>
            {threeActive
              ? `Studio 3D · ${String(orbitDeg).padStart(3, "0")}°`
              : staticFallback
                ? `Studio Stage · ${currentPreset.label}`
                : "Studio Stage · Loading Showroom"}
          </span>
          {threeActive && (
            <span
              className={`hidden items-center gap-1 border-l pl-2.5 sm:inline-flex ${
                isLight
                  ? "border-[#D5CEC2] text-[#697180]"
                  : "border-[#2A2E37] text-[#8E95A2]"
              }`}
            >
              <Move3d className="h-3 w-3" aria-hidden="true" />
              Drag to Orbit
            </span>
          )}
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {threeActive && (
            <div
              role="group"
              aria-label="Vehicle paint finish"
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 backdrop-blur-md transition-colors ${
                isLight
                  ? "border-[#D5CEC2] bg-white/88"
                  : "border-[#2A2E37] bg-[#121418]/85"
              }`}
            >
              <span
                className={`mr-1 hidden font-mono text-[9px] uppercase tracking-[0.14em] md:inline ${
                  isLight ? "text-[#697180]" : "text-[#8E95A2]"
                }`}
              >
                Finish
              </span>
              {CAR_PAINT_PRESETS.map((preset) => {
                const selected = paintId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPaint(preset.id)}
                    title={preset.label}
                    aria-label={`${preset.label} paint finish`}
                    aria-pressed={selected}
                    className={`h-4 w-4 rounded-full border transition-transform hover:scale-110 ${
                      selected
                        ? isLight
                          ? "scale-110 border-[#121418] ring-1 ring-ember ring-offset-1 ring-offset-white"
                          : "scale-110 border-[#F4F2EE] ring-1 ring-ember ring-offset-1 ring-offset-[#121418]"
                        : isLight
                          ? "border-[#121418]/25"
                          : "border-white/25"
                    }`}
                    style={{ backgroundColor: preset.swatch }}
                  />
                );
              })}
            </div>
          )}

          <div
            role="group"
            aria-label="Showroom camera angles"
            className={`inline-flex border backdrop-blur-md transition-colors ${
              isLight
                ? "border-[#D5CEC2] bg-white/88"
                : "border-[#2A2E37] bg-[#121418]/85"
            }`}
          >
            {PRESET_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectPreset(key)}
                className={`px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:px-3 ${
                  activePreset === key
                    ? isLight
                      ? "bg-[#121418] font-medium text-[#F7F5F0]"
                      : "bg-[#F4F2EE] font-medium text-[#0D0E10]"
                    : isLight
                      ? "text-[#484F5C] hover:text-[#121418]"
                      : "text-[#A6ABB4] hover:text-[#F4F2EE]"
                }`}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
