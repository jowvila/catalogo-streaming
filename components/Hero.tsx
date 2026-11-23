import Image from "next/image";
import Link from "next/link";
import { posterUrl } from "@/lib/tmdb";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function Hero({ item }: { item: CatalogItem }) {
  const backdrop = posterUrl(item.backdropPath, "w1280");

  return (
    <section className="relative flex min-h-[62vh] items-end sm:min-h-[70vh]">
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
      <div className="absolute inset-0 bg-gradient-to-r from-[color:var(--background)] via-[color:var(--background)]/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--background)] via-transparent to-transparent" />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <div className="max-w-xl">
          <span className="inline-block rounded bg-accent px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-white">
            Em destaque
          </span>
          <h1 className="mt-3 font-title text-4xl uppercase leading-none tracking-wide text-balance sm:text-6xl">
            {item.title}
          </h1>
          <div className="mt-2 text-sm text-zinc-300">
            {item.year} • {item.mediaType === "tv" ? "Série" : "Filme"}
          </div>
          {item.overview && (
            <p className="mt-3 line-clamp-3 max-w-md text-sm text-zinc-200 sm:text-base">
              {item.overview}
            </p>
          )}
          <Link
            href={`/title/${item.mediaType}/${item.id}`}
            className="mt-5 inline-block rounded bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            Ver detalhes
          </Link>
        </div>
      </div>
    </section>
  );
}
