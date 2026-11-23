"use server";

import { revalidatePath } from "next/cache";
import {
  removeListItem,
  setRating,
  upsertListItem,
  type ListItemInput,
  type ListItemKey,
} from "@/lib/lists";

export async function setStatusAction(input: ListItemInput) {
  await upsertListItem(input);
  revalidatePath("/lists");
  revalidatePath(`/title/${input.mediaType}/${input.tmdbId}`);
}

export async function setRatingAction(key: ListItemKey, rating: number | null) {
  await setRating(key, rating);
  revalidatePath("/lists");
}

export async function removeAction(key: ListItemKey) {
  await removeListItem(key);
  revalidatePath("/lists");
  revalidatePath(`/title/${key.mediaType}/${key.tmdbId}`);
}
