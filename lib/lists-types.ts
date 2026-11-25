import type { MediaType } from "./tmdb-types";

export type Status = "want" | "watched";

export const STATUS_LABELS: Record<Status, string> = {
  want: "Quero assistir",
  watched: "Já assisti",
};

export interface ListItem {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  status: Status;
}

export function statusKey(mediaType: MediaType, tmdbId: number): string {
  return `${mediaType}:${tmdbId}`;
}
