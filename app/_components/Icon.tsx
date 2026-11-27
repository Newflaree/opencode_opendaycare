import type { ComponentProps } from "react";

export type IconProps = ComponentProps<"svg">;

/** Shared stroke-icon wrapper (lucide-style paths, currentColor by default). */
export default function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}
