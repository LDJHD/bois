import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      translate="no"
      className={cn("notranslate group inline-flex items-center gap-2.5", className)}
      aria-label="Bois & Flamme — accueil"
    >
      <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-ink shadow-[0_8px_24px_-10px_rgba(234,88,12,0.9)] transition-transform duration-300 group-hover:-rotate-3">
        <svg viewBox="0 0 40 40" className="size-8" aria-hidden="true">
          <defs>
            <linearGradient id="logo-flame-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fb923c" />
              <stop offset="1" stopColor="#c2410c" />
            </linearGradient>
          </defs>
          <path
            d="M20 4c.6 5.5-5.4 6.8-5.4 13.6 0 4.9 3.5 8.4 8.4 8.4 5.5 0 8.9-3.6 8.9-9 0-4.3-2.1-7.6-4.9-10.3.7 3.5-1.4 5.5-2.8 6.2.7-3.4-1.4-6.2-4.2-8.9Z"
            fill="url(#logo-flame-gradient)"
          />
          <path
            d="M20 16.5c.4 2.8-2.8 3.5-2.8 6.9 0 2.4 1.7 4.1 4.1 4.1 2.7 0 4.5-1.7 4.5-4.5 0-2-1-3.8-2.4-5.2.3 1.7-.7 2.8-1.4 3.1.4-1.7-.7-3.4-2-4.4Z"
            fill="#fff7ed"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.38rem] font-semibold tracking-[-0.035em]",
            light ? "text-white" : "text-ink",
          )}
        >
          Bois <span className="text-brand-600">&</span> Flamme
        </span>
        <span
          className={cn(
            "mt-1 text-[0.54rem] font-bold uppercase tracking-[0.28em]",
            light ? "text-stone-400" : "text-ink-muted",
          )}
        >
          La casa del fuoco · Europe
        </span>
      </span>
    </Link>
  );
}
