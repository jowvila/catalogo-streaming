import Image from "next/image";
import Link from "next/link";
import RatingBadge from "@/components/RatingBadge";
import TrailerButton from "@/components/TrailerButton";
import { posterUrl } from "@/lib/images";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function Hero({
  item,
  youtubeKey = null,
}: {
  item: CatalogItem;
  youtubeKey?: string | null;
}) {
  const backdrop = posterUrl(item.backdropPath, "w1280");
  const href = `/title/${item.mediaType}/${item.id}`;

  return (
    <section className="relative flex min-h-[82vh] items-end overflow-hidden sm:min-h-[90vh]">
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
      {/* degradês em camadas: lateral para o texto, base para fundir nas fileiras, vinheta para profundidade */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/20 to-transparent" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% -10%, transparent 40%, rgba(0,0,0,.55))",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur-sm">
            <span className="text-accent">●</span> Em destaque esta semana
          </span>
          <h1 className="mt-4 font-title text-5xl uppercase leading-[0.95] tracking-wide text-balance drop-shadow-xl sm:text-7xl">
            {item.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-zinc-300">
            <span className="rounded border border-white/30 px-1.5 py-0.5 text-xs uppercase tracking-wide">
              {item.mediaType === "tv" ? "Série" : "Filme"}
            </span>
            {item.year && (
              <>
                <span className="text-zinc-500">•</span>
                <span>{item.year}</span>
              </>
            )}
            {item.rating != null && (
              <>
                <span className="text-zinc-500">•</span>
                <RatingBadge value={item.rating} />
              </>
            )}
          </div>
          {item.overview && (
            <p className="mt-4 line-clamp-3 max-w-xl text-zinc-200 drop-shadow sm:text-lg">
              {item.overview}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={href}
              className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-2.5 font-semibold text-black transition hover:bg-white/85 active:scale-[0.97] motion-reduce:active:scale-100"
            >
              <span aria-hidden="true">▶</span> Ver detalhes
            </Link>
            <Link
              href={href}
              className="inline-flex items-center gap-2 rounded-md bg-white/15 px-6 py-2.5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.97] motion-reduce:active:scale-100"
            >
              <span aria-hidden="true">ⓘ</span> Mais informações
            </Link>
            <TrailerButton youtubeKey={youtubeKey} variant="hero" />
          </div>
        </div>
      </div>
    </section>
  );
}
