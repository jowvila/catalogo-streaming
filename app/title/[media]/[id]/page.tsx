import Image from "next/image";
import { notFound } from "next/navigation";
import JustWatchAttribution from "@/components/JustWatchAttribution";
import ProviderList from "@/components/ProviderList";
import { getDetails, getWatchProviders, posterUrl } from "@/lib/tmdb";
import type { MediaType } from "@/lib/tmdb-types";

export const dynamic = "force-dynamic";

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

  const [details, providers] = await Promise.all([
    getDetails(mediaType, numericId),
    getWatchProviders(mediaType, numericId),
  ]);
  const poster = posterUrl(details.posterPath, "w342");
  const backdrop = posterUrl(details.backdropPath, "w1280");

  return (
    <div className="pb-12">
      <div className="relative min-h-[38vh] sm:min-h-[52vh]">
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
        <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/40 to-transparent" />
      </div>

      <main className="relative z-10 mx-auto -mt-24 max-w-5xl px-4 sm:-mt-28 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="relative aspect-[2/3] w-32 shrink-0 overflow-hidden rounded-lg bg-zinc-800 shadow-xl sm:w-44">
            {poster && (
              <Image
                src={poster}
                alt={details.title}
                fill
                sizes="176px"
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-0 sm:pt-20">
            <h1 className="font-title text-3xl uppercase leading-none tracking-wide text-balance sm:text-5xl">
              {details.title}
              {details.year ? ` (${details.year})` : ""}
            </h1>
            {details.overview && (
              <p className="mt-3 max-w-2xl text-zinc-300">{details.overview}</p>
            )}
            <section className="mt-6">
              <h2 className="mb-2 text-lg font-semibold">Onde assistir</h2>
              <ProviderList providers={providers} />
              <JustWatchAttribution />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
