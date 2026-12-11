"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
  badge,
}: {
  images: string[];
  name: string;
  badge?: string | null;
}) {
  const gallery = images.length > 0 ? images : ["/images/product-buches-chene.jpg"];
  const [active, setActive] = useState(0);
  const current = gallery[Math.min(active, gallery.length - 1)];

  function go(direction: number) {
    setActive((index) => (index + direction + gallery.length) % gallery.length);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="group relative aspect-[4/5] overflow-hidden rounded-[1.6rem] border border-sand bg-cream shadow-soft sm:aspect-[5/5.4]">
        <Image
          key={current}
          src={current}
          alt={`${name} — immagine ${active + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 46vw"
          className="animate-fade-in object-cover"
        />
        {badge ? (
          <span className="absolute left-4 top-4 rounded-full bg-ink/90 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-white backdrop-blur">
            {badge}
          </span>
        ) : null}
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[0.65rem] font-semibold text-ink-soft shadow-sm backdrop-blur">
          <Expand className="size-3.5" />
          {active + 1} / {gallery.length}
        </span>
        {gallery.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Immagine precedente"
              className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur transition hover:bg-white hover:text-brand-700"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Immagine successiva"
              className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur transition hover:bg-white hover:text-brand-700"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        ) : null}
      </div>

      {gallery.length > 1 ? (
        <div className="grid grid-cols-4 gap-2.5">
          {gallery.slice(0, 4).map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Vedi immagine ${index + 1}`}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl border-2 bg-cream transition",
                active === index
                  ? "border-brand-500 ring-2 ring-brand-500/15"
                  : "border-transparent opacity-75 hover:opacity-100",
              )}
            >
              <Image src={image} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
