import type { SVGProps } from "react";

export interface SuiseiStarMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
  variant?: "4pt" | "8pt";
}

/** Flat geometric Suisei star signature mark inheriting currentColor. */
export function SuiseiStarMark({
  size = 14,
  variant = "4pt",
  className,
  ...props
}: SuiseiStarMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M8 1L9.65 6.35L15 8L9.65 9.65L8 15L6.35 9.65L1 8L6.35 6.35L8 1Z"
        fill="currentColor"
      />
      {variant === "8pt" && (
        <path
          d="M8 3.2L8.95 7.05L12.8 8L8.95 8.95L8 12.8L7.05 8.95L3.2 8L7.05 7.05L8 3.2Z"
          fill="currentColor"
          opacity={0.72}
          transform="rotate(45 8 8)"
        />
      )}
    </svg>
  );
}

export default SuiseiStarMark;
