import { ICON_PATHS, type IconKey } from "@/lib/icon-paths";

export function PlatformIcon({ name, size = 20 }: { name: IconKey; size?: number }) {
  const d = ICON_PATHS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}
