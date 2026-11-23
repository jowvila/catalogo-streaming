import SearchBar from "@/components/SearchBar";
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
    <main className="mx-auto max-w-5xl px-4 py-8">
      <SearchBar initialQuery={query} />
      <h2 className="mt-6 mb-3 text-xl font-semibold">
        {query ? `Resultados para "${query}"` : "Busque um filme ou série"}
      </h2>
      <TitleGrid items={results} />
    </main>
  );
}
