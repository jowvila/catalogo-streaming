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

const LISTA_PARAM: Record<string, Status> = {
  quero: "want",
  assisti: "watched",
};

export function parseLista(
  value: string | string[] | undefined,
): Status | null {
  if (typeof value !== "string") return null;
  return LISTA_PARAM[value] ?? null;
}

export const STATUS_PARAM: Record<Status, string> = {
  want: "quero",
  watched: "assisti",
};
