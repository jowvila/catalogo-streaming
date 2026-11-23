import TitleGrid from "@/components/TitleGrid";
import { searchMulti } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const results = query ? await searchMulti(query) : [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h2 className="mb-4 font-title text-2xl uppercase tracking-wide">
        {query ? `Resultados para "${query}"` : "Busque um filme ou série"}
      </h2>
      <TitleGrid items={results} />
    </main>
  );
}
