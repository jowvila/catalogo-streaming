import TitleCard from "./TitleCard";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function TitleRow({
  title,
  items,
}: {
  title: string;
  items: CatalogItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-2 px-4 font-title text-xl uppercase tracking-wide sm:px-6">
        {title}
      </h2>
      <div className="flex gap-3 overflow-x-auto px-4 pb-3 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <div
            key={`${item.mediaType}-${item.id}`}
            className="w-28 shrink-0 sm:w-36"
          >
            <TitleCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
