import SearchBar from "@/components/SearchBar";
import TitleGrid from "@/components/TitleGrid";
import { getPopular } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [movies, series] = await Promise.all([
    getPopular("movie"),
    getPopular("tv"),
  ]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <SearchBar />
      <section className="mt-8">
        <h2 className="mb-3 text-xl font-semibold">Filmes populares</h2>
        <TitleGrid items={movies} />
      </section>
      <section className="mt-10">
        <h2 className="mb-3 text-xl font-semibold">Séries populares</h2>
        <TitleGrid items={series} />
      </section>
    </main>
  );
}
