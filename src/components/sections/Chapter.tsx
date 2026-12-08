import type { ReactNode, CSSProperties } from "react";

/** A measured document section. `sticky` pins its content while the camera works. */
export function Chapter({
  id,
  label,
  height = "220vh",
  sticky = true,
  children,
  style,
}: {
  id: string;
  label: string;
  height?: string;
  sticky?: boolean;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <section
      id={id}
      className={`chapter${sticky ? "" : " flow"}`}
      data-chapter={id}
      data-sticky={sticky ? "true" : "false"}
      aria-label={label}
      style={{ height: sticky ? height : undefined, ...style }}
    >
      {sticky ? <div className="pin">{children}</div> : children}
    </section>
  );
}
