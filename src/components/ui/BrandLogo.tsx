interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  markOnly?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 20, text: "text-[11px] tracking-[0.22em]" },
  md: { icon: 24, text: "text-[13px] tracking-[0.24em]" },
  lg: { icon: 30, text: "text-[15px] tracking-[0.26em]" },
};

/**
 * Custom architectural Carola monogram + wordmark.
 */
export function BrandLogo({
  size = "md",
  markOnly = false,
  className = "",
}: BrandLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <span
      className={`inline-flex items-center gap-2.5 text-ink select-none ${className}`}
      aria-label="Carola"
    >
      <svg
        width={dims.icon}
        height={dims.icon}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="21"
          height="21"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M16.5 8.5C15.3 7.2 13.7 6.5 11.8 6.5C8.3 6.5 5.8 8.9 5.8 12C5.8 15.1 8.3 17.5 11.8 17.5C13.7 17.5 15.3 16.8 16.5 15.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
        />
        <circle cx="17.5" cy="12" r="1.75" fill="#C8452D" />
      </svg>
      {!markOnly && (
        <span className={`font-mono font-medium uppercase ${dims.text}`}>
          CAROLA
        </span>
      )}
    </span>
  );
}
