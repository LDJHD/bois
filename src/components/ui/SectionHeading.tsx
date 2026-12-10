import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  hrefLabel = "Tout voir",
  align = "left",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <p className={cn("eyebrow", light && "text-brand-300")}>{eyebrow}</p> : null}
        <h2
          className={cn(
            "mt-2 text-balance font-display text-[1.85rem] leading-[1.05] tracking-[-0.03em] sm:text-4xl lg:text-[2.7rem]",
            light ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className={cn("mt-3 max-w-xl text-sm leading-relaxed sm:text-[0.95rem]", light ? "text-stone-400" : "text-ink-soft")}>
            {description}
          </p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className={cn(
            "group inline-flex shrink-0 items-center gap-2 text-sm font-bold transition",
            light ? "text-brand-300 hover:text-white" : "text-brand-700 hover:text-brand-800",
          )}
        >
          {hrefLabel}
          <span
            className={cn(
              "grid size-7 place-items-center rounded-full border transition group-hover:translate-x-1",
              light ? "border-white/20" : "border-sand-dark bg-white",
            )}
          >
            <ArrowRight className="size-3.5" />
          </span>
        </Link>
      ) : null}
    </div>
  );
}
