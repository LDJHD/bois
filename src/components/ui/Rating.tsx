import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  count,
  size = "sm",
  className,
}: {
  value: number;
  count?: number;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const starSize = size === "md" ? "size-4" : size === "xs" ? "size-3" : "size-3.5";
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="flex items-center gap-0.5" aria-label={`Note ${value} sur 5`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              starSize,
              index < Math.round(value)
                ? "fill-amber-400 text-amber-400"
                : "fill-stone-200 text-stone-200",
            )}
          />
        ))}
      </span>
      <span className={cn("font-semibold text-ink-soft", size === "xs" ? "text-[0.65rem]" : "text-xs")}>
        {value.toFixed(1)}
      </span>
      {typeof count === "number" ? (
        <span className={cn("text-ink-muted", size === "xs" ? "text-[0.65rem]" : "text-xs")}>
          ({count})
        </span>
      ) : null}
    </span>
  );
}
