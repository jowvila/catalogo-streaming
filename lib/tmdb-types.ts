export type MediaType = "movie" | "tv";

export interface CatalogItem {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  year: string | null;
}

export interface TitleDetails {
  id: number;
  mediaType: MediaType;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  year: string | null;
}

export interface Provider {
  id: number;
  name: string;
  logoPath: string | null;
}

export class TmdbError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "TmdbError";
  }
}
