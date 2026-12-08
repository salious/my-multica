import artwork from "./agent-home.png";
import { cn } from "../../lib/utils";

export type MulticaIconMode = "static" | "think" | "intro";

interface MulticaIconProps extends Omit<React.ComponentProps<"svg">, "mode"> {
  mode?: MulticaIconMode;
  shape?: "square" | "circle";
  size?: number;
  title?: string;
}

export function MulticaIcon({
  mode = "static", shape = "square", size, title, className, style, ...props
}: MulticaIconProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn(
        "inline-block shrink-0 overflow-hidden",
        size == null && "size-[1em]",
        shape === "circle" ? "rounded-full" : "rounded-[20%]",
        mode === "intro" && "multica-pop",
        mode === "think" && "motion-safe:animate-pulse",
        className,
      )}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <image href={typeof artwork === "string" ? artwork : artwork.src} width="100" height="100" />
    </svg>
  );
}
