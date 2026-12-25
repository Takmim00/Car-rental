"use client";

import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react";

const RING_MASK =
  "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)";

export interface SpotlightSurfaceProps extends ComponentPropsWithoutRef<"div"> {
  /** Radius of the pointer-following radial glow in px. */
  size?: number;
  /** CSS color for the spotlight glow and edge ring. */
  color?: string;
  /** Highlight the 1px border edge nearest the cursor. */
  ring?: boolean;
}

/**
 * Pointer-following radial spotlight surface with lit hairline border ring.
 * Adapted from 21st.dev Spotlight (https://21st.dev/@kevingirelli/components/spotlight)
 * for Carola's CSS custom-property tokens with zero re-renders on pointermove.
 */
export function SpotlightSurface({
  size = 340,
  color = "var(--accent)",
  ring = true,
  className = "",
  children,
  onPointerMove,
  ...props
}: SpotlightSurfaceProps) {
  const frameRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const circle = `${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%)`;

  const ringStyle: CSSProperties = {
    background: `radial-gradient(${circle}, color-mix(in oklab, ${color} 48%, transparent), transparent 62%)`,
    mask: RING_MASK,
    maskComposite: "exclude",
    WebkitMask: RING_MASK,
    WebkitMaskComposite: "xor",
  };

  return (
    <div
      data-slot="spotlight-surface"
      className={`group/spotlight relative isolate ${className}`}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (event.pointerType === "touch") return;
        const target = event.currentTarget;
        const { clientX, clientY } = event;
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
        frameRef.current = requestAnimationFrame(() => {
          const bounds = target.getBoundingClientRect();
          target.style.setProperty("--spot-x", `${clientX - bounds.left}px`);
          target.style.setProperty("--spot-y", `${clientY - bounds.top}px`);
        });
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-focus-within/spotlight:opacity-100 group-hover/spotlight:opacity-100 motion-reduce:hidden"
        style={{
          background: `radial-gradient(${circle}, color-mix(in oklab, ${color} 11%, transparent), transparent 72%)`,
        }}
      />
      {ring && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit] p-px opacity-0 transition-opacity duration-300 group-focus-within/spotlight:opacity-100 group-hover/spotlight:opacity-100 motion-reduce:hidden"
          style={ringStyle}
        />
      )}
      {children}
    </div>
  );
}

export default SpotlightSurface;
