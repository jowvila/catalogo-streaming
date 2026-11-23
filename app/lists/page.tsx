import Image from "next/image";
import Link from "next/link";
import RatingControl from "@/components/RatingControl";
import { getMyLists } from "@/lib/lists";
import { posterUrl } from "@/lib/tmdb";
import type { ListItem, Status } from "@/lib/lists-types";

export const dynamic = "force-dynamic";

const SECTIONS: { status: Status; title: string }[] = [
  { status: "watching", title: "Assistindo" },
  { status: "want", title: "Quero assistir" },
  { status: "watched", title: "Já assisti" },
];

function Row({ item }: { item: ListItem }) {
  const poster = posterUrl(item.posterPath, "w92");
  return (
    <li className="flex items-center gap-3 py-2">
      <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded bg-zinc-200 dark:bg-zinc-800">
        {poster && (
          <Image src={poster} alt="" fill sizes="44px" className="object-cover" />
        )}
      </div>
      <Link
        href={`/title/${item.mediaType}/${item.tmdbId}`}
        className="flex-1 font-medium hover:underline"
      >
        {item.title}
      </Link>
      {item.status === "watched" && (
        <RatingControl
          tmdbId={item.tmdbId}
          mediaType={item.mediaType}
          initial={item.rating}
        />
      )}
    </li>
  );
}

export default async function ListsPage() {
  const lists = await getMyLists();
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Minhas listas</h1>
      {SECTIONS.map(({ status, title }) => (
        <section key={status} className="mt-8">
          <h2 className="mb-2 text-lg font-semibold">{title}</h2>
          {lists[status].length === 0 ? (
            <p className="text-sm text-zinc-500">Nada aqui ainda.</p>
          ) : (
            <ul className="divide-y divide-black/5 dark:divide-white/10">
              {lists[status].map((item) => (
                <Row key={`${item.mediaType}-${item.tmdbId}`} item={item} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
