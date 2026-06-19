import { cn } from "@/lib/utils";

/** A single monstera leaf silhouette — used sparingly as background texture. */
export function MonsteraLeaf({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="currentColor"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <path d="M100 8c-7 28-31 41-58 44 18 9 24 24 22 41 14-9 25-7 33 2-1-18 6-31 21-39-19-3-31-15-37-37-6 22-18 34-37 37 15 8 22 21 21 39 8-9 19-11 33-2-2-17 4-32 22-41-27-3-51-16-58-44z" />
      <path
        d="M100 8C100 60 100 150 100 192"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        opacity="0.5"
      />
    </svg>
  );
}

/** A soft cloud wisp. */
export function CloudWisp({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 80"
      fill="currentColor"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <path d="M40 60c-18 0-32-12-32-27S22 6 40 6c6 0 12 2 17 5C62 4 71 0 81 0c17 0 31 12 34 28 4-2 8-3 13-3 16 0 29 12 29 27s-13 27-29 27H40z" />
      <ellipse cx="240" cy="52" rx="70" ry="16" opacity="0.5" />
    </svg>
  );
}

/** A mountain ridge line — used at section edges. */
export function MountainRidge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      fill="currentColor"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <path d="M0 120L180 36l120 54 160-78 180 96 160-66 220 78L1200 120z" />
    </svg>
  );
}
