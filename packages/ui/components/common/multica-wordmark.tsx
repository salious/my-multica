import { cn } from "../../lib/utils";

interface MulticaWordmarkProps extends React.ComponentProps<"svg"> {
  writeDelayMs?: number;
  title?: string;
}

export function MulticaWordmark({
  writeDelayMs, title = "智能体之家", className, style, ...props
}: MulticaWordmarkProps) {
  return (
    <svg
      viewBox="0 0 104 24"
      role="img"
      aria-label={title}
      className={cn("inline-block h-[1em] w-auto shrink-0", writeDelayMs != null && "multica-pop", className)}
      style={{ animationDelay: writeDelayMs == null ? undefined : `${writeDelayMs}ms`, ...style }}
      {...props}
    >
      <text x="52" y="19" textAnchor="middle" fontSize="20" fontWeight="650" fill="currentColor">
        智能体之家
      </text>
    </svg>
  );
}
