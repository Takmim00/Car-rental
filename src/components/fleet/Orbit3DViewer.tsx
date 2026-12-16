"use client";

import { Loader2, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Orbit3DViewerProps {
  posterSrc: string;
  alt: string;
}

/**
 * Interactive 360° OrbitControls viewer powered by Three.js + MeshoptDecoder.
 */
export default function Orbit3DViewer({ posterSrc, alt }: Orbit3DViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">(
    "loading"
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const testCanvas = document.createElement("canvas");
    const hasWebGL = Boolean(
      testCanvas.getContext("webgl2") || testCanvas.getContext("webgl")
    );

    if (prefersReduced || !hasWebGL) {
      setStatus("fallback");
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const mountViewer = async () => {
      const host = hostRef.current;
      if (!host || cancelled) return;

      try {
        const [
          THREE,
          { GLTFLoader },
          { MeshoptDecoder },
          { OrbitControls },
          { RoomEnvironment },
        ] = await Promise.all([
          import("three"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/libs/meshopt_decoder.module.js"),
          import("three/examples/jsm/controls/OrbitControls.js"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
        ]);

        if (cancelled) return;

        const w = host.clientWidth || 900;
        const h = host.clientHeight || 480;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;

        const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
        camera.position.set(3.6, 1.4, 4.4);

        const key = new THREE.DirectionalLight(0xffffff, 2.1);
        key.position.set(3, 6, 4);
        scene.add(key);

        const rim = new THREE.DirectionalLight(0xc8452d, 0.75);
        rim.position.set(-4, 2, -4);
        scene.add(rim);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.minDistance = 2.8;
        controls.maxDistance = 7.2;
        controls.maxPolarAngle = Math.PI / 2 - 0.04;
        controls.target.set(0, 0.45, 0);

        resetRef.current = () => {
          camera.position.set(3.6, 1.4, 4.4);
          controls.target.set(0, 0.45, 0);
          controls.update();
        };

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);

        let rafId = 0;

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

            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 3.6 / maxDim;
            model.scale.setScalar(scale);
            model.position.set(
              -center.x * scale,
              -box.min.y * scale,
              -center.z * scale
            );
            scene.add(model);
            setStatus("ready");

            const animate = () => {
              if (cancelled) return;
              controls.update();
              renderer.render(scene, camera);
              rafId = window.requestAnimationFrame(animate);
            };
            animate();
          },
          undefined,
          () => {
            if (!cancelled) setStatus("fallback");
          }
        );

        const onResize = () => {
          if (!host) return;
          const nw = host.clientWidth || 900;
          const nh = host.clientHeight || 480;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };
        window.addEventListener("resize", onResize);

        cleanup = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("resize", onResize);
          controls.dispose();
          pmrem.dispose();
          envTex.dispose();
          renderer.dispose();
          host.innerHTML = "";
        };
      } catch {
        if (!cancelled) setStatus("fallback");
      }
    };

    void mountViewer();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#090A0C]">
      {status !== "ready" && (
        <img
          src={posterSrc}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      <div ref={hostRef} className="relative z-10 h-full w-full" />

      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex items-center justify-between">
        <span className="border border-[#25282E] bg-[#15171A]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#A6ABB4]">
          {status === "loading" ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              Loading 360° Studio Model
            </span>
          ) : status === "ready" ? (
            "Drag to Orbit · Scroll to Zoom"
          ) : (
            "Studio High-Resolution Preview"
          )}
        </span>

        {status === "ready" && (
          <button
            type="button"
            onClick={() => resetRef.current?.()}
            className="pointer-events-auto inline-flex items-center gap-1.5 border border-[#25282E] bg-[#15171A] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4F2EE] hover:border-ember"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset Camera</span>
          </button>
        )}
      </div>
    </div>
  );
}
