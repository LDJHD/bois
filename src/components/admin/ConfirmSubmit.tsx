"use client";

import type { ReactNode } from "react";

export function ConfirmSubmit({
  message,
  className,
  children,
  title,
  ariaLabel,
}: {
  message: string;
  className?: string;
  children: ReactNode;
  title?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="submit"
      title={title}
      aria-label={ariaLabel}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
