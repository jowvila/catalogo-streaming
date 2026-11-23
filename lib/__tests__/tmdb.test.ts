import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  getDetails,
  getPopular,
  getWatchProviders,
  posterUrl,
} from "@/lib/tmdb";
import { TmdbError } from "@/lib/tmdb-types";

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
  });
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
