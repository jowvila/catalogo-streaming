"use client";

import { useState, useTransition } from "react";
import RatingStars from "./RatingStars";
import { setRatingAction } from "@/app/actions/lists";
import type { MediaType } from "@/lib/tmdb-types";

export default function RatingControl({
  tmdbId,
  mediaType,
  initial,
}: {
  tmdbId: number;
  mediaType: MediaType;
  initial: number | null;
}) {
  const [value, setValue] = useState(initial ?? 0);
  const [, startTransition] = useTransition();

  return (
    <RatingStars
      value={value}
      onChange={(next) => {
        setValue(next ?? 0);
        startTransition(() => setRatingAction({ tmdbId, mediaType }, next));
      }}
    />
  );
}
