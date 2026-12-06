import Link from "next/link";
import Hero from "@/components/Hero";
import HomeTabs from "@/components/HomeTabs";
import RatingFilter from "@/components/RatingFilter";
import TitleGrid from "@/components/TitleGrid";
import TitleRow from "@/components/TitleRow";
import { supabaseConfigured } from "@/lib/auth-routes";
import { getMyList, getMyStatuses } from "@/lib/lists";
import {
  parseLista,
  STATUS_LABELS,
  STATUS_PARAM,
  type Status,
} from "@/lib/lists-types";
import { hasResults, parseNota } from "@/lib/rating-filter";
import { createClient } from "@/lib/supabase/server";
import { getPopular, getTopRated, getTrailer, getTrending } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

async function getSession(): Promise<{
  loggedIn: boolean;
  statuses?: Record<string, Status>;
}> {
  if (!supabaseConfigured()) return { loggedIn: false };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { loggedIn: false };
  return { loggedIn: true, statuses: await getMyStatuses() };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const lista = parseLista(sp.lista);
  const nota = parseNota(sp.nota);

  const [session, trending] = await Promise.all([
    getSession(),
    getTrending("week"),
  ]);
  const featured = trending.find((item) => item.backdropPath) ?? trending[0];
  const heroTrailer = featured
    ? await getTrailer(featured.mediaType, featured.id)
    : null;
  const { loggedIn, statuses } = session;

  let content;
  if (lista !== null) {
    if (!loggedIn) {
      content = (
        <p className="py-12 text-center text-zinc-400">
          <Link
            href={`/login?redirect=${encodeURIComponent(`/?lista=${STATUS_PARAM[lista]}`)}`}
            className="font-medium text-white underline"
          >
            Entre
          </Link>{" "}
          para ver sua lista de {STATUS_LABELS[lista].toLowerCase()}.
        </p>
      );
    } else {
      const items = (await getMyList(lista)).map((it) => ({
        id: it.tmdbId,
        mediaType: it.mediaType,
        title: it.title,
        posterPath: it.posterPath,
        backdropPath: null,
        overview: "",
        year: null,
        rating: null,
      }));
      content = items.length ? (
        <TitleGrid items={items} loggedIn statuses={statuses} />
      ) : (
        <p className="py-12 text-center text-zinc-400">
          Sua lista está vazia. Marque títulos com o “+”.
        </p>
      );
    }
  } else if (nota !== null) {
    const [filmes, series] = await Promise.all([
      getTopRated("movie", nota),
      getTopRated("tv", nota),
    ]);
    content = hasResults(filmes, series) ? (
      <div className="flex flex-col gap-6">
        <TitleRow
          title="Filmes mais bem avaliados"
          items={filmes}
          loggedIn={loggedIn}
          statuses={statuses}
        />
        <TitleRow
          title="Séries mais bem avaliadas"
          items={series}
          loggedIn={loggedIn}
          statuses={statuses}
        />
      </div>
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
    content = (
      <div className="flex flex-col gap-6">
        <TitleRow
          title="Em alta esta semana"
          items={trending}
          loggedIn={loggedIn}
          statuses={statuses}
        />
        <TitleRow
          title="Filmes populares"
          items={movies}
          loggedIn={loggedIn}
          statuses={statuses}
        />
        <TitleRow
          title="Séries populares"
          items={series}
          loggedIn={loggedIn}
          statuses={statuses}
        />
      </div>
    );
  }

  return (
    <div className="pb-12">
      {featured && <Hero item={featured} youtubeKey={heroTrailer} />}
      <div className="relative z-10 -mt-8 flex flex-col gap-6 sm:-mt-12">
        <div className="flex flex-col gap-4 px-4 sm:px-6">
          <HomeTabs active={lista} />
          {lista === null && <RatingFilter active={nota} />}
        </div>
        {content}
      </div>
    </div>
  );
}
