import type { CSSProperties } from "react";
import { ICONS, type IconName } from "./icons";

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: CSSProperties;
  className?: string;
};

/** Inline Remix icon. Decorative by default (aria-hidden). */
export function Icon({ name, size = 24, color = "currentColor", style, className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ flexShrink: 0, display: "block", ...style }}
    >
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** The gold key, flipped and tilted as in the original. */
export function KeyIcon({ size = 23, style }: { size?: number; style?: CSSProperties }) {
  return (
    <Icon name="key-fill" size={size} color="rgba(208, 158, 32, 0.8)" style={{ transform: "scaleX(-1) rotate(-45deg)", ...style }} />
  );
}
