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

  // O destaque vem sempre das tendências, para a página manter o topo fixo.
  const trending = await getTrending("week");
  const featured = trending.find((item) => item.backdropPath) ?? trending[0];

  let rows;
  if (nota !== null) {
    const [filmes, series] = await Promise.all([
      getTopRated("movie", nota),
      getTopRated("tv", nota),
    ]);
    rows = hasResults(filmes, series) ? (
      <>
        <TitleRow title="Filmes mais bem avaliados" items={filmes} />
        <TitleRow title="Séries mais bem avaliadas" items={series} />
      </>
    ) : (
      <p className="px-4 py-8 text-center text-zinc-400 sm:px-6">
        Nenhum título encontrado nessa faixa.
      </p>
    );
  } else {
    const [movies, series] = await Promise.all([
      getPopular("movie"),
      getPopular("tv"),
    ]);
    rows = (
      <>
        <TitleRow title="Em alta esta semana" items={trending} />
        <TitleRow title="Filmes populares" items={movies} />
        <TitleRow title="Séries populares" items={series} />
      </>
    );
  }

  return (
    <div className="pb-12">
      {featured && <Hero item={featured} />}
      <div className="relative z-10 -mt-8 flex flex-col gap-6 sm:-mt-12">
        <div className="px-4 sm:px-6">
          <RatingFilter active={nota} />
        </div>
        {rows}
      </div>
    </div>
  );
}
