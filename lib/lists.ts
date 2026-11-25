import "server-only";
import { createClient } from "./supabase/server";
import { statusKey } from "./lists-types";
import type { ListItem, Status } from "./lists-types";
import type { MediaType } from "./tmdb-types";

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

export async function setStatus(input: ListItemInput): Promise<void> {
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
}

export async function getMyList(status: Status): Promise<ListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("list_items")
    .select("tmdb_id, media_type, title, poster_path, status")
    .eq("status", status)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as ListItemRow[]).map((row) => ({
    tmdbId: row.tmdb_id,
    mediaType: row.media_type as MediaType,
    title: row.title,
    posterPath: row.poster_path,
    status: row.status as Status,
  }));
}

export async function getMyStatuses(): Promise<Record<string, Status>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("list_items")
    .select("tmdb_id, media_type, status");
  if (error) throw error;
  const map: Record<string, Status> = {};
  for (const row of (data ?? []) as Pick<
    ListItemRow,
    "tmdb_id" | "media_type" | "status"
  >[]) {
    map[statusKey(row.media_type as MediaType, row.tmdb_id)] =
      row.status as Status;
  }
  return map;
}
