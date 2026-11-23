import "server-only";
import { createClient } from "./supabase/server";
import { groupByStatus } from "./lists-types";
import type { ListItem, ListsByStatus, Status } from "./lists-types";
import type { MediaType } from "./tmdb-types";

export { groupByStatus };

export interface ListItemInput {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  status: Status;
}

export interface ListItemKey {
  tmdbId: number;
  mediaType: MediaType;
}

export async function upsertListItem(input: ListItemInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_list_status", {
    p_tmdb_id: input.tmdbId,
    p_media_type: input.mediaType,
    p_title: input.title,
    p_poster_path: input.posterPath,
    p_status: input.status,
  });
  if (error) throw error;
}

export async function setRating(
  key: ListItemKey,
  rating: number | null,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("list_items")
    .update({ rating, updated_at: new Date().toISOString() })
    .eq("tmdb_id", key.tmdbId)
    .eq("media_type", key.mediaType);
  if (error) throw error;
}

export async function removeListItem(key: ListItemKey): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("list_items")
    .delete()
    .eq("tmdb_id", key.tmdbId)
    .eq("media_type", key.mediaType);
  if (error) throw error;
}

interface ListItemRow {
  tmdb_id: number;
  media_type: string;
  title: string;
  poster_path: string | null;
  status: string;
  rating: number | null;
}

export async function getMyLists(): Promise<ListsByStatus> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("list_items")
    .select("tmdb_id, media_type, title, poster_path, status, rating")
    .order("updated_at", { ascending: false });
  if (error) throw error;

  const items: ListItem[] = ((data ?? []) as ListItemRow[]).map((row) => ({
    tmdbId: row.tmdb_id,
    mediaType: row.media_type as MediaType,
    title: row.title,
    posterPath: row.poster_path,
    status: row.status as Status,
    rating: row.rating,
  }));
  return groupByStatus(items);
}
