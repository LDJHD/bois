"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Quote, Star } from "lucide-react";
import type { Testimonial } from "@/lib/testimonials";
import { cn, getInitials } from "@/lib/utils";

const AVATARS = [
  "bg-brand-700",
  "bg-forest-700",
  "bg-ink",
  "bg-[#8a4b2a]",
  "bg-[#5b6b45]",
  "bg-[#7a3e3e]",
];

export function TestimonialsSlider({ testimonials }: { testimonials: Testimonial[] }) {
  const total = testimonials.length;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const frameRef = useRef(0);
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      const scroller = scrollerRef.current;
      if (!scroller || total === 0) return;
      const next = ((index % total) + total) % total;
      const child = scroller.children[next] as HTMLElement | undefined;
      activeRef.current = next;
      setActive(next);
      if (!child) return;
      scroller.scrollTo({
        left: child.offsetLeft - scroller.offsetLeft,
        behavior: "smooth",
      });
    },
    [total],
  );

  useEffect(() => {
    if (paused || hovering || total <= 1) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const timer = window.setInterval(() => goTo(activeRef.current + 1), 4200);
    return () => window.clearInterval(timer);
  }, [paused, hovering, total, goTo]);

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  function handleScroll() {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const scroller = scrollerRef.current;
      if (!scroller) return;
      let nearest = 0;
      let distance = Number.POSITIVE_INFINITY;
      Array.from(scroller.children).forEach((node, index) => {
        const element = node as HTMLElement;
        const delta = Math.abs(element.offsetLeft - scroller.offsetLeft - scroller.scrollLeft);
        if (delta < distance) {
          distance = delta;
          nearest = index;
        }
      });
      if (nearest !== activeRef.current) {
        activeRef.current = nearest;
        setActive(nearest);
      }
    });
  }

  if (total === 0) return null;

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carrousel"
      aria-label={`Avis clients — ${total} témoignages`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
    >
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {testimonials.map((testimonial, index) => (
          <figure
            key={testimonial.id}
            className="flex w-[86%] shrink-0 snap-start flex-col rounded-2xl border border-sand bg-white p-5 shadow-card transition sm:w-[47%] lg:w-[31.8%]"
          >
            <div className="flex items-center justify-between gap-2">
              <Quote className="size-7 text-brand-200" aria-hidden="true" />
              <span className="flex items-center gap-0.5 text-amber-400" aria-label="Note 5 sur 5">
                {Array.from({ length: 5 }).map((_, star) => (
                  <Star key={star} className="size-3 fill-current" />
                ))}
              </span>
            </div>
            <blockquote className="mt-3 flex-1 text-[0.84rem] leading-relaxed text-ink-soft">
              « {testimonial.quote} »
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-sand/70 pt-4">
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full text-[0.62rem] font-extrabold text-white",
                  AVATARS[index % AVATARS.length],
                )}
                aria-hidden="true"
              >
                {getInitials(testimonial.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.78rem] font-bold text-ink">{testimonial.name}</p>
                <p className="truncate text-[0.64rem] text-ink-muted">
                  {testimonial.city} · {testimonial.country}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-ivory px-2 py-1 text-[0.56rem] font-bold uppercase tracking-wide text-ink-muted ring-1 ring-sand">
                {testimonial.langLabel}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-sand/80 sm:w-48">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-700 transition-[width] duration-500"
              style={{ width: `${((active + 1) / total) * 100}%` }}
            />
          </div>
          <p className="text-[0.66rem] font-bold tabular-nums text-ink-muted">
            <span className="text-ink">{String(active + 1).padStart(2, "0")}</span>
            {" / "}
            {total} avis
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            className="grid size-9 place-items-center rounded-full border border-sand bg-white text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
            aria-label={paused ? "Reprendre le défilement des avis" : "Mettre en pause le défilement des avis"}
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            className="grid size-9 place-items-center rounded-full border border-sand bg-white text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
            aria-label="Avis précédent"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            className="grid size-9 place-items-center rounded-full border border-sand bg-white text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
            aria-label="Avis suivant"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
