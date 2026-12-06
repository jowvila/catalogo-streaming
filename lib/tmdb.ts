import "server-only";
import { posterUrl } from "./images";
import type {
  CatalogItem,
  MediaType,
  Provider,
  TitleDetails,
} from "./tmdb-types";
import { TmdbError } from "./tmdb-types";

export { posterUrl };

const BASE = "https://api.themoviedb.org/3";

interface RawItem {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  media_type?: string;
  overview?: string;
  vote_average?: number;
}

interface RawProvider {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
}

async function tmdbGet<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("language", "pt-BR");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN ?? ""}`,
        accept: "application/json",
      },
    });
  } catch (cause) {
    throw new TmdbError("Falha ao contatar o TMDB.", { cause });
  }

  if (!res.ok) {
    throw new TmdbError(`O TMDB respondeu com status ${res.status}.`);
  }
  return (await res.json()) as T;
}

function yearOf(date?: string): string | null {
  return date && date.length >= 4 ? date.slice(0, 4) : null;
}

/** Arredonda a nota do TMDB para uma casa decimal; 0 ou ausente vira null (sem votos). */
function ratingOf(vote?: number): number | null {
  return typeof vote === "number" && vote > 0
    ? Math.round(vote * 10) / 10
    : null;
}

function toCatalogItem(raw: RawItem, media: MediaType): CatalogItem {
  return {
    id: raw.id,
    mediaType: media,
    title: raw.title ?? raw.name ?? "",
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    overview: raw.overview ?? "",
    year: yearOf(raw.release_date ?? raw.first_air_date),
    rating: ratingOf(raw.vote_average),
  };
}

export async function getPopular(media: MediaType): Promise<CatalogItem[]> {
  const data = await tmdbGet<{ results: RawItem[] }>(`/${media}/popular`, {
    watch_region: "BR",
    page: "1",
  });
  return data.results.map((raw) => toCatalogItem(raw, media));
}

export interface RawVideo {
  key: string;
  site: string;
  type: string;
  official: boolean;
  iso_639_1?: string;
}

export function pickTrailerKey(videos: RawVideo[]): string | null {
  const candidates = videos.filter(
    (v) =>
      v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
  );
  if (candidates.length === 0) return null;
  const score = (v: RawVideo) =>
    (v.official ? 4 : 0) +
    (v.type === "Trailer" ? 2 : 0) +
    (v.iso_639_1 === "pt" ? 1 : 0);
  let best = candidates[0];
  for (const v of candidates) {
    if (score(v) > score(best)) best = v;
  }
  return best.key;
}

export async function getTrailer(
  media: MediaType,
  id: number,
): Promise<string | null> {
  const data = await tmdbGet<{ results: RawVideo[] }>(`/${media}/${id}/videos`);
  const fromPt = pickTrailerKey(data.results);
  if (fromPt) return fromPt;
  const all = await tmdbGet<{ results: RawVideo[] }>(`/${media}/${id}/videos`, {
    language: "en-US",
  });
  return pickTrailerKey(all.results);
}

export async function getTopRated(
  media: MediaType,
  minRating: number,
): Promise<CatalogItem[]> {
  const minVotes = media === "movie" ? "300" : "100";
  const data = await tmdbGet<{ results: RawItem[] }>(`/discover/${media}`, {
    "vote_average.gte": String(minRating),
    "vote_count.gte": minVotes,
    sort_by: "vote_average.desc",
    watch_region: "BR",
    page: "1",
  });
  return data.results.map((raw) => toCatalogItem(raw, media));
}

export async function getTrending(
  window: "day" | "week" = "week",
): Promise<CatalogItem[]> {
  const data = await tmdbGet<{ results: RawItem[] }>(
    `/trending/all/${window}`,
  );
  return data.results
    .filter((raw) => raw.media_type === "movie" || raw.media_type === "tv")
    .map((raw) => toCatalogItem(raw, raw.media_type as MediaType));
}

export async function searchMulti(query: string): Promise<CatalogItem[]> {
  if (!query.trim()) return [];
  const data = await tmdbGet<{ results: RawItem[] }>("/search/multi", {
    query,
    page: "1",
  });
  return data.results
    .filter((raw) => raw.media_type === "movie" || raw.media_type === "tv")
    .map((raw) => toCatalogItem(raw, raw.media_type as MediaType));
}

export async function getDetails(
  media: MediaType,
  id: number,
): Promise<TitleDetails> {
  const raw = await tmdbGet<RawItem>(`/${media}/${id}`);
  return {
    id: raw.id,
    mediaType: media,
    title: raw.title ?? raw.name ?? "",
    overview: raw.overview ?? "",
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    year: yearOf(raw.release_date ?? raw.first_air_date),
    rating: ratingOf(raw.vote_average),
  };
}

export async function getWatchProviders(
  media: MediaType,
  id: number,
): Promise<Provider[]> {
  const data = await tmdbGet<{
    results?: Record<string, { flatrate?: RawProvider[] }>;
  }>(`/${media}/${id}/watch/providers`);
  const flatrate = data.results?.BR?.flatrate ?? [];
  return flatrate.map((provider) => ({
    id: provider.provider_id,
    name: provider.provider_name,
    logoPath: provider.logo_path ?? null,
  }));
}
