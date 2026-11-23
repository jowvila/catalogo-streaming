import Hero from "@/components/Hero";
import TitleRow from "@/components/TitleRow";
import { getPopular, getTrending } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function Home() {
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
        <TitleRow title="Em alta esta semana" items={trending} />
        <TitleRow title="Filmes populares" items={movies} />
        <TitleRow title="Séries populares" items={series} />
      </div>
    </div>
  );
}
