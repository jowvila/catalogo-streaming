"use client";

import { useTransition } from "react";
import { removeAction, setStatusAction } from "@/app/actions/lists";
import type { Status } from "@/lib/lists-types";
import type { MediaType } from "@/lib/tmdb-types";

const LABELS: Record<Status, string> = {
  want: "Quero assistir",
  watching: "Assistindo",
  watched: "Já assisti",
};

export default function ListActions({
  tmdbId,
  mediaType,
  title,
  posterPath,
  status,
}: {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  status?: Status;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {(Object.keys(LABELS) as Status[]).map((option) => (
        <button
          key={option}
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(() =>
              setStatusAction({
                tmdbId,
                mediaType,
                title,
                posterPath,
                status: option,
              }),
            )
          }
          className={`rounded-md border px-3 py-1 text-sm disabled:opacity-50 ${
            status === option
              ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
              : "border-black/15 dark:border-white/20"
          }`}
        >
          {LABELS[option]}
        </button>
      ))}
      {status && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(() => removeAction({ tmdbId, mediaType }))
          }
          className="text-sm text-zinc-500 hover:underline disabled:opacity-50"
        >
          Remover
        </button>
      )}
    </div>
  );
}
