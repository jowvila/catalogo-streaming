"use server";

import { revalidatePath } from "next/cache";
import {
  removeListItem,
  setStatus,
  type ListItemInput,
  type ListItemKey,
} from "@/lib/lists";

export async function setStatusAction(input: ListItemInput) {
  await setStatus(input);
  revalidatePath("/");
  revalidatePath(`/title/${input.mediaType}/${input.tmdbId}`);
}

export async function removeAction(key: ListItemKey) {
  await removeListItem(key);
  revalidatePath("/");
  revalidatePath(`/title/${key.mediaType}/${key.tmdbId}`);
}
