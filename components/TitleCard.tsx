import Image from "next/image";
import Link from "next/link";
import { posterUrl } from "@/lib/tmdb";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function TitleCard({ item }: { item: CatalogItem }) {
  const poster = posterUrl(item.posterPath, "w342");
  return (
    <Link
      href={`/title/${item.mediaType}/${item.id}`}
      className="group block"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
        {poster ? (
          <Image
            src={poster}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 33vw, 180px"
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-zinc-500">
            Sem pôster
          </div>
        )}
      </div>
      <div className="mt-1 line-clamp-2 text-sm font-medium">{item.title}</div>
      {item.year && <div className="text-xs text-zinc-500">{item.year}</div>}
    </Link>
  );
}
