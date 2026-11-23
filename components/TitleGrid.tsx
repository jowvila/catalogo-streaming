import TitleCard from "./TitleCard";
import type { CatalogItem } from "@/lib/tmdb-types";

export default function TitleGrid({ items }: { items: CatalogItem[] }) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-zinc-500">
        Nenhum título encontrado.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {items.map((item) => (
        <TitleCard key={`${item.mediaType}-${item.id}`} item={item} />
      ))}
    </div>
  );
}
