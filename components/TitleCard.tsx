import Image from "next/image";
import Link from "next/link";
import MarkButton from "@/components/MarkButton";
import RatingBadge from "@/components/RatingBadge";
import { posterUrl } from "@/lib/images";
import type { Status } from "@/lib/lists-types";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function TitleCard({
  item,
  loggedIn,
  status,
}: {
  item: CatalogItem;
  loggedIn?: boolean;
  status?: Status | null;
}) {
  const poster = posterUrl(item.posterPath, "w342");
  return (
    <div className="group relative">
      <Link
        href={`/title/${item.mediaType}/${item.id}`}
        className="block transition-transform duration-200 hover:scale-105 focus-visible:scale-105 focus-visible:outline-none"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-zinc-800 shadow-lg ring-white/0 group-focus-visible:ring-2 group-focus-visible:ring-white">
          {poster ? (
            <Image
              src={poster}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 33vw, 160px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-2 text-center text-xs text-zinc-500">
              Sem pôster
            </div>
          )}
          {item.rating != null && (
            <RatingBadge
              value={item.rating}
              size="sm"
              className="absolute left-1.5 top-1.5 z-10"
            />
          )}
        </div>
        <div className="mt-1 line-clamp-1 text-xs text-zinc-300">
          {item.title}
        </div>
      </Link>
      {loggedIn !== undefined && (
        <div className="absolute right-1.5 top-1.5 z-20">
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
