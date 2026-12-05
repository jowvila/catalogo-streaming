import Image from "next/image";
import Link from "next/link";
import MarkButton from "@/components/MarkButton";
import RatingBadge from "@/components/RatingBadge";
import { posterUrl } from "@/lib/images";
import type { Status } from "@/lib/lists-types";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function RowCard({
  item,
  loggedIn,
  status,
}: {
  item: CatalogItem;
  loggedIn?: boolean;
  status?: Status | null;
}) {
  const img = posterUrl(item.backdropPath ?? item.posterPath, "w780");

  return (
    <div className="group/card relative">
      <Link
        href={`/title/${item.mediaType}/${item.id}`}
        className="relative block aspect-video w-full overflow-hidden rounded-lg bg-zinc-800 shadow-md ring-1 ring-white/5 transition duration-300 ease-out will-change-transform hover:scale-[1.06] hover:shadow-2xl hover:ring-white/25 focus-visible:scale-[1.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none motion-reduce:hover:scale-100"
      >
        {img ? (
          <Image
            src={img}
            alt=""
            fill
            sizes="(max-width: 640px) 45vw, 240px"
            className="object-cover transition duration-500 group-hover/card:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-zinc-500">
            {item.title}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        {item.rating != null && (
          <RatingBadge
            value={item.rating}
            size="sm"
            className="absolute left-2 top-2 z-10"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 p-2.5">
          <div className="line-clamp-1 text-sm font-semibold text-white drop-shadow-md">
            {item.title}
          </div>
          {item.year && (
            <div className="mt-0.5 text-[0.65rem] uppercase tracking-wide text-zinc-300">
              {item.year} • {item.mediaType === "tv" ? "Série" : "Filme"}
            </div>
          )}
        </div>
      </Link>
      {loggedIn !== undefined && (
        <div className="absolute right-2 top-2 z-20">
          <MarkButton
            item={{
              tmdbId: item.id,
              mediaType: item.mediaType,
              title: item.title,
              posterPath: item.posterPath,
            }}
            current={status ?? null}
            loggedIn={loggedIn}
          />
        </div>
      )}
    </div>
  );
}
