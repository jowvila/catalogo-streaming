import type { MediaType } from "./tmdb-types";

export type Status = "want" | "watching" | "watched";

export interface ListItem {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  status: Status;
  rating: number | null;
}

export type ListsByStatus = Record<Status, ListItem[]>;

export function groupByStatus(items: ListItem[]): ListsByStatus {
  const groups: ListsByStatus = { want: [], watching: [], watched: [] };
  for (const item of items) {
    groups[item.status].push(item);
  }
  return groups;
}
