import Hero from "@/components/Hero";
import RatingFilter from "@/components/RatingFilter";
import TitleRow from "@/components/TitleRow";
import { hasResults, parseNota } from "@/lib/rating-filter";
import { getPopular, getTopRated, getTrending } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const nota = parseNota((await searchParams).nota);

  if (nota !== null) {
    const [filmes, series] = await Promise.all([
      getTopRated("movie", nota),
      getTopRated("tv", nota),
    ]);
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <RatingFilter active={nota} />
        {hasResults(filmes, series) ? (
          <div className="mt-8 flex flex-col gap-6">
            <TitleRow title="Filmes mais bem avaliados" items={filmes} />
            <TitleRow title="Séries mais bem avaliadas" items={series} />
          </div>
        ) : (
          <p className="mt-12 text-center text-zinc-400">
            Nenhum título encontrado nessa faixa.
          </p>
        )}
      </main>
    );
  }

  const [trending, movies, series] = await Promise.all([
    getTrending("week"),
    getPopular("movie"),
    getPopular("tv"),
  ]);
  const featured =
    trending.find((item) => item.backdropPath) ??
    movies.find((item) => item.backdropPath) ??
    movies[0];

  return (
    <div className="pb-12">
      {featured && <Hero item={featured} />}
      <div className="relative z-10 -mt-8 flex flex-col gap-6 sm:-mt-12">
        <div className="px-4 sm:px-6">
          <RatingFilter active={null} />
        </div>
        <TitleRow title="Em alta esta semana" items={trending} />
        <TitleRow title="Filmes populares" items={movies} />
        <TitleRow title="Séries populares" items={series} />
      </div>
    </div>
  );
}
