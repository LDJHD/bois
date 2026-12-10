"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-2 text-[0.68rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700 print:hidden"
    >
      <Printer className="size-3.5" />
      Imprimer
    </button>
  );
}
