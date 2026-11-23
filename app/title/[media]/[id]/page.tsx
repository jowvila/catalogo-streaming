import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import JustWatchAttribution from "@/components/JustWatchAttribution";
import ListActions from "@/components/ListActions";
import ProviderList from "@/components/ProviderList";
import { supabaseConfigured } from "@/lib/auth-routes";
import { createClient } from "@/lib/supabase/server";
import { getDetails, getWatchProviders, posterUrl } from "@/lib/tmdb";
import type { Status } from "@/lib/lists-types";
import type { MediaType } from "@/lib/tmdb-types";

export const dynamic = "force-dynamic";

async function getListStatus(
  mediaType: MediaType,
  tmdbId: number,
): Promise<{ loggedIn: boolean; status?: Status }> {
  if (!supabaseConfigured()) return { loggedIn: false };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { loggedIn: false };
  const { data } = await supabase
    .from("list_items")
    .select("status")
    .eq("tmdb_id", tmdbId)
    .eq("media_type", mediaType)
    .maybeSingle();
  return { loggedIn: true, status: (data?.status as Status) ?? undefined };
}

export default async function TitlePage({
  params,
}: {
  params: Promise<{ media: string; id: string }>;
}) {
  const { media, id } = await params;
  if (media !== "movie" && media !== "tv") notFound();
  const mediaType = media as MediaType;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const [details, providers, list] = await Promise.all([
    getDetails(mediaType, numericId),
    getWatchProviders(mediaType, numericId),
    getListStatus(mediaType, numericId),
  ]);
  const poster = posterUrl(details.posterPath, "w342");

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="relative aspect-[2/3] w-40 shrink-0 overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
          {poster && (
            <Image
              src={poster}
              alt={details.title}
              fill
              sizes="160px"
              className="object-cover"
            />
          )}
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">
            {details.title}
            {details.year ? ` (${details.year})` : ""}
          </h1>
          {details.overview && (
            <p className="mt-3 text-zinc-700 dark:text-zinc-300">
              {details.overview}
            </p>
          )}
          <section className="mt-6">
            <h2 className="mb-2 text-lg font-semibold">Onde assistir</h2>
            <ProviderList providers={providers} />
            <JustWatchAttribution />
          </section>

          <section className="mt-6">
            <h2 className="mb-2 text-lg font-semibold">Minha lista</h2>
            {list.loggedIn ? (
              <ListActions
                tmdbId={numericId}
                mediaType={mediaType}
                title={details.title}
                posterPath={details.posterPath}
                status={list.status}
              />
            ) : (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                <Link href="/login" className="font-medium underline">
                  Entre
                </Link>{" "}
                para adicionar às suas listas.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
