import type { CSSProperties } from "react";

/** Ikon Material Icons Round. `code` = codepoint dari Figma, mis. "\uE88A". */
export default function Icon({
  code,
  size = 24,
  className = "",
  style,
}: {
  code: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span aria-hidden="true" className={`mi ${className}`} style={{ fontSize: size, ...style }}>
      {code}
    </span>
  );
}
