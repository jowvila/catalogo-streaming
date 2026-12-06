"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { removeAction, setStatusAction } from "@/app/actions/lists";
import { STATUS_LABELS, type Status } from "@/lib/lists-types";
import type { MediaType } from "@/lib/tmdb-types";

type Item = {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
};

export default function MarkButton({
  item,
  current,
  loggedIn,
}: {
  item: Item;
  current: Status | null;
  loggedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const pathname = usePathname();

  if (!loggedIn) {
    return (
      <Link
        href={`/login?redirect=${encodeURIComponent(pathname)}`}
        aria-label="Entrar para marcar"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-lg text-white ring-1 ring-white/30 backdrop-blur-sm hover:bg-black/80"
      >
        ＋
      </Link>
    );
  }

  const choose = (status: Status) => {
    setOpen(false);
    startTransition(() => setStatusAction({ ...item, status }));
  };
  const clear = () => {
    setOpen(false);
    startTransition(() =>
      removeAction({ tmdbId: item.tmdbId, mediaType: item.mediaType }),
    );
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Adicionar à lista"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-8 w-8 items-center justify-center rounded-full text-lg ring-1 backdrop-blur-sm transition hover:brightness-110 active:scale-90 motion-reduce:active:scale-100 ${
          current
            ? "bg-white text-black ring-white"
            : "bg-black/60 text-white ring-white/30 hover:bg-black/80"
        }`}
      >
        {current ? "✓" : "＋"}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-md border border-white/10 bg-zinc-900 py-1 shadow-xl"
        >
          {(Object.keys(STATUS_LABELS) as Status[]).map((status) => (
            <button
              key={status}
              type="button"
              role="menuitem"
              aria-pressed={current === status}
              disabled={pending}
              onClick={() => choose(status)}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-white/10 disabled:opacity-50"
            >
              {STATUS_LABELS[status]}
              {current === status && <span aria-hidden="true">✓</span>}
            </button>
          ))}
          {current && (
            <button
              type="button"
              role="menuitem"
              disabled={pending}
              onClick={clear}
              className="w-full px-3 py-2 text-left text-sm text-zinc-400 hover:bg-white/10 disabled:opacity-50"
            >
              Remover
            </button>
          )}
        </div>
      )}
    </div>
  );
}
