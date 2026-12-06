import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  getDetails,
  getPopular,
  getTopRated,
  getTrailer,
  getTrending,
  getWatchProviders,
  pickTrailerKey,
  posterUrl,
  type RawVideo,
} from "@/lib/tmdb";
import { TmdbError } from "@/lib/tmdb-types";

const vid = (o: Partial<RawVideo>): RawVideo => ({
  key: "k",
  site: "YouTube",
  type: "Trailer",
  official: false,
  ...o,
});

const OLD_ENV = process.env;

function mockFetchOnce(body: unknown, ok = true, status = 200) {
  const fn = vi.fn().mockResolvedValue({
    ok,
    status,
    json: async () => body,
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

beforeEach(() => {
  process.env = { ...OLD_ENV, TMDB_API_TOKEN: "test-token" };
});

afterEach(() => {
  vi.unstubAllGlobals();
  process.env = OLD_ENV;
});

test("getPopular monta a URL com region=BR, language=pt-BR e Bearer", async () => {
  const fetchMock = mockFetchOnce({
    results: [
      {
        id: 1,
        title: "Filme",
        poster_path: "/p.jpg",
        backdrop_path: "/b.jpg",
        overview: "Uma sinopse.",
        release_date: "2020-05-01",
        vote_average: 8.456,
      },
    ],
  });
  const items = await getPopular("movie");
  const [url, init] = fetchMock.mock.calls[0];
  expect(String(url)).toContain("/movie/popular");
  expect(String(url)).toContain("language=pt-BR");
  expect(String(url)).toContain("watch_region=BR");
  expect((init as RequestInit).headers).toMatchObject({
    Authorization: "Bearer test-token",
  });
  expect(items[0]).toEqual({
    id: 1,
    mediaType: "movie",
    title: "Filme",
    posterPath: "/p.jpg",
    backdropPath: "/b.jpg",
    overview: "Uma sinopse.",
    year: "2020",
    rating: 8.5,
  });
});

test("ratingOf arredonda para uma casa e vira null sem votos", async () => {
  mockFetchOnce({
    results: [
      { id: 1, title: "Com nota", vote_average: 7.04 },
      { id: 2, title: "Sem votos", vote_average: 0 },
      { id: 3, title: "Sem campo" },
    ],
  });
  const items = await getPopular("movie");
  expect(items[0].rating).toBe(7);
  expect(items[1].rating).toBeNull();
  expect(items[2].rating).toBeNull();
});

test("pickTrailerKey prefere oficial, depois Trailer, depois pt-BR", () => {
  expect(
    pickTrailerKey([vid({ key: "a", official: false }), vid({ key: "b", official: true })]),
  ).toBe("b");
  expect(
    pickTrailerKey([
      vid({ key: "t", type: "Teaser", official: true }),
      vid({ key: "r", type: "Trailer", official: true }),
    ]),
  ).toBe("r");
  expect(
    pickTrailerKey([
      vid({ key: "en", iso_639_1: "en", official: true }),
      vid({ key: "pt", iso_639_1: "pt", official: true }),
    ]),
  ).toBe("pt");
});

test("pickTrailerKey ignora não-YouTube e tipos irrelevantes, e devolve null sem candidato", () => {
  expect(
    pickTrailerKey([vid({ key: "x", site: "Vimeo" }), vid({ key: "y", type: "Featurette" })]),
  ).toBeNull();
  expect(pickTrailerKey([])).toBeNull();
});

test("getTrailer busca /videos e devolve a key escolhida", async () => {
  const fetchMock = mockFetchOnce({
    results: [
      { key: "ZZZ", site: "YouTube", type: "Trailer", official: true, iso_639_1: "pt" },
    ],
  });
  const key = await getTrailer("movie", 603);
  expect(String(fetchMock.mock.calls[0][0])).toContain("/movie/603/videos");
  expect(key).toBe("ZZZ");
});

test("getTrailer prefere trailer oficial (en) a teaser pt-BR, sem curto-circuito", async () => {
  const fn = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        results: [
          { key: "ptteaser", site: "YouTube", type: "Teaser", official: false, iso_639_1: "pt" },
        ],
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        results: [
          { key: "enofficial", site: "YouTube", type: "Trailer", official: true, iso_639_1: "en" },
        ],
      }),
    });
  vi.stubGlobal("fetch", fn);
  expect(await getTrailer("movie", 1)).toBe("enofficial");
});

test("getTopRated monta /discover com nota mínima, votos, ordenação e BR", async () => {
  const fetchMock = mockFetchOnce({
    results: [
      {
        id: 7,
        title: "Bem avaliado",
        poster_path: "/p.jpg",
        backdrop_path: "/b.jpg",
        vote_average: 8.7,
      },
    ],
  });
  const items = await getTopRated("movie", 8);
  const s = String(fetchMock.mock.calls[0][0]);
  expect(s).toContain("/discover/movie");
  expect(s).toContain("vote_average.gte=8");
  expect(s).toContain("sort_by=vote_average.desc");
  expect(s).toContain("watch_region=BR");
  expect(s).toContain("vote_count.gte=300");
  expect(items[0].id).toBe(7);
  expect(items[0].rating).toBe(8.7);
});

test("getTopRated usa vote_count.gte=100 para séries", async () => {
  const fetchMock = mockFetchOnce({ results: [] });
  await getTopRated("tv", 9);
  expect(String(fetchMock.mock.calls[0][0])).toContain("vote_count.gte=100");
});

test("getTrending busca /trending/all/week e mapeia só filmes e séries", async () => {
  const fetchMock = mockFetchOnce({
    results: [
      {
        id: 10,
        media_type: "movie",
        title: "Filme Novo",
        poster_path: "/p.jpg",
        backdrop_path: "/b.jpg",
        overview: "x",
        release_date: "2026-01-01",
      },
      {
        id: 20,
        media_type: "tv",
        name: "Série Nova",
        poster_path: "/q.jpg",
        backdrop_path: "/c.jpg",
        overview: "y",
        first_air_date: "2026-02-02",
      },
      { id: 30, media_type: "person", name: "Alguém" },
    ],
  });
  const items = await getTrending();
  const [url] = fetchMock.mock.calls[0];
  expect(String(url)).toContain("/trending/all/week");
  expect(String(url)).toContain("language=pt-BR");
  expect(items.map((i) => i.id)).toEqual([10, 20]);
  expect(items[0].mediaType).toBe("movie");
  expect(items[1].mediaType).toBe("tv");
  expect(items[1].title).toBe("Série Nova");
});

test("getWatchProviders retorna só flatrate do BR mapeado para Provider[]", async () => {
  mockFetchOnce({
    results: {
      BR: {
        flatrate: [
          { provider_id: 8, provider_name: "Netflix", logo_path: "/n.jpg" },
        ],
        rent: [
          { provider_id: 2, provider_name: "Apple TV", logo_path: "/a.jpg" },
        ],
      },
    },
  });
  const providers = await getWatchProviders("movie", 1);
  expect(providers).toEqual([{ id: 8, name: "Netflix", logoPath: "/n.jpg" }]);
});

test("getWatchProviders retorna [] quando não há BR ou não há flatrate", async () => {
  mockFetchOnce({ results: { US: { flatrate: [] } } });
  expect(await getWatchProviders("tv", 5)).toEqual([]);
});

test("getDetails lança TmdbError quando o fetch responde 500", async () => {
  mockFetchOnce({}, false, 500);
  await expect(getDetails("movie", 1)).rejects.toBeInstanceOf(TmdbError);
});

test("as funções lançam TmdbError quando o fetch falha na rede", async () => {
  const fn = vi.fn().mockRejectedValue(new Error("network"));
  vi.stubGlobal("fetch", fn);
  await expect(getPopular("movie")).rejects.toBeInstanceOf(TmdbError);
});

test("posterUrl monta a URL de imagem ou retorna null", () => {
  expect(posterUrl("/p.jpg")).toBe("https://image.tmdb.org/t/p/w500/p.jpg");
  expect(posterUrl(null)).toBeNull();
});
