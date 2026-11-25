"use client";

import { useRef } from "react";
import RowCard from "./RowCard";
import { statusKey, type Status } from "@/lib/lists-types";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function TitleRow({
  title,
  items,
  loggedIn,
  statuses,
}: {
  title: string;
  items: CatalogItem[];
  loggedIn?: boolean;
  statuses?: Record<string, Status>;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollBy = (direction: number) => {
    const el = trackRef.current;
    if (el)
      el.scrollBy({ left: direction * el.clientWidth * 0.82, behavior: "smooth" });
  };

  return (
    <section className="group/row relative">
      <h2 className="mb-2 px-4 font-title text-xl uppercase tracking-wide sm:px-6">
        {title}
      </h2>
      <div className="relative">
        <button
          type="button"
          aria-label="Voltar"
          onClick={() => scrollBy(-1)}
          className="absolute left-0 top-0 bottom-3 z-20 hidden w-10 items-center justify-center bg-gradient-to-r from-black/70 to-transparent text-2xl text-white opacity-0 transition-opacity duration-200 group-hover/row:opacity-100 sm:flex"
        >
          ‹
        </button>
        <div
          ref={trackRef}
          className="flex gap-2.5 overflow-x-auto scroll-smooth px-4 pb-3 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <div
              key={`${item.mediaType}-${item.id}`}
              className="w-[44vw] max-w-[260px] shrink-0 sm:w-56"
            >
              <RowCard
                item={item}
                loggedIn={loggedIn}
                status={statuses?.[statusKey(item.mediaType, item.id)] ?? null}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-label="Avançar"
          onClick={() => scrollBy(1)}
          className="absolute right-0 top-0 bottom-3 z-20 hidden w-10 items-center justify-center bg-gradient-to-l from-black/70 to-transparent text-2xl text-white opacity-0 transition-opacity duration-200 group-hover/row:opacity-100 sm:flex"
        >
          ›
        </button>
      </div>
    </section>
  );
}
