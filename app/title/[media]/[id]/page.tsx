import Image from "next/image";
import { notFound } from "next/navigation";
import JustWatchAttribution from "@/components/JustWatchAttribution";
import MarkButton from "@/components/MarkButton";
import ProviderList from "@/components/ProviderList";
import RatingBadge from "@/components/RatingBadge";
import TrailerButton from "@/components/TrailerButton";
import { supabaseConfigured } from "@/lib/auth-routes";
import { posterUrl } from "@/lib/images";
import { createClient } from "@/lib/supabase/server";
import { getDetails, getTrailer, getWatchProviders } from "@/lib/tmdb";
import type { Status } from "@/lib/lists-types";
import type { MediaType } from "@/lib/tmdb-types";

export const dynamic = "force-dynamic";

async function getMark(
  mediaType: MediaType,
  tmdbId: number,
): Promise<{ loggedIn: boolean; status: Status | null }> {
  if (!supabaseConfigured()) return { loggedIn: false, status: null };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { loggedIn: false, status: null };
  const { data } = await supabase
    .from("list_items")
    .select("status")
    .eq("tmdb_id", tmdbId)
    .eq("media_type", mediaType)
    .maybeSingle();
  return { loggedIn: true, status: (data?.status as Status) ?? null };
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
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const [details, providers, mark, trailerKey] = await Promise.all([
    getDetails(mediaType, numericId),
    getWatchProviders(mediaType, numericId),
    getMark(mediaType, numericId),
    getTrailer(mediaType, numericId),
  ]);
  const poster = posterUrl(details.posterPath, "w342");
  const backdrop = posterUrl(details.backdropPath, "w1280");

  return (
    <div className="pb-16">
      <div className="relative min-h-[46vh] overflow-hidden sm:min-h-[62vh]">
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
      </div>

      <main className="relative z-10 mx-auto -mt-32 max-w-5xl px-4 sm:-mt-40 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <div className="relative aspect-[2/3] w-32 shrink-0 overflow-hidden rounded-xl bg-zinc-800 shadow-2xl ring-1 ring-white/10 sm:w-48">
            {poster && (
              <Image
                src={poster}
                alt={details.title}
                fill
                sizes="192px"
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-0 pb-2">
            <h1 className="font-title text-3xl uppercase leading-none tracking-wide text-balance drop-shadow sm:text-5xl">
              {details.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-zinc-300">
              <span className="rounded border border-white/30 px-1.5 py-0.5 text-xs uppercase tracking-wide">
                {mediaType === "tv" ? "Série" : "Filme"}
              </span>
              {details.year && (
                <>
                  <span className="text-zinc-500">•</span>
                  <span>{details.year}</span>
                </>
              )}
              {details.rating != null && (
                <>
                  <span className="text-zinc-500">•</span>
                  <RatingBadge value={details.rating} />
                </>
              )}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <MarkButton
                item={{
                  tmdbId: numericId,
                  mediaType,
                  title: details.title,
                  posterPath: details.posterPath,
                }}
                current={mark.status}
                loggedIn={mark.loggedIn}
              />
              <span className="text-sm text-zinc-400">
                {mark.loggedIn ? "Minha lista" : "Entre para marcar"}
              </span>
              <TrailerButton youtubeKey={trailerKey} variant="detail" />
            </div>
          </div>
        </div>

        {details.overview && (
          <p className="mt-6 max-w-2xl leading-relaxed text-zinc-300">
            {details.overview}
          </p>
        )}

        <section className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm">
          <h2 className="mb-3 text-lg font-semibold">Onde assistir</h2>
          <ProviderList providers={providers} />
          <JustWatchAttribution />
        </section>
      </main>
    </div>
  );
}
