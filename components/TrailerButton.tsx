"use client";

import { useEffect, useState } from "react";

export default function TrailerButton({
  youtubeKey,
  variant = "detail",
}: {
  youtubeKey: string | null;
  variant?: "hero" | "detail";
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!youtubeKey) return null;

  const btn =
    variant === "hero"
      ? "inline-flex items-center gap-2 rounded-md bg-white/15 px-6 py-2.5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.97] motion-reduce:active:scale-100"
      : "inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2 text-sm font-medium transition hover:bg-white/10 active:scale-[0.97] motion-reduce:active:scale-100";

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={btn}>
        <span aria-hidden="true">▶</span> Assistir trailer
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trailer"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-lg bg-black shadow-2xl"
          >
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setOpen(false)}
              className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              ✕
            </button>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeKey}?autoplay=1`}
              title="Trailer"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </div>
      )}
    </>
  );
}
