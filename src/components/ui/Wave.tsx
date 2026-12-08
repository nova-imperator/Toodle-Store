/** Wavy edge between two colour areas. Draws in `currentColor`; `flip` for a top edge. */
export function Wave({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true" style={flip ? { transform: "scaleY(-1)" } : undefined}>
      <path d="M0 26C120 6 240 6 360 22S600 44 720 28 960 4 1080 18 1320 44 1440 26V48H0Z" fill="currentColor" />
    </svg>
  );
}