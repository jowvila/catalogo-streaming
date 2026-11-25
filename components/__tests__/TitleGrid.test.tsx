import { render, screen } from "@testing-library/react";
import TitleGrid from "@/components/TitleGrid";
import type { CatalogItem } from "@/lib/tmdb-types";

const items: CatalogItem[] = [
  {
    id: 1,
    mediaType: "movie",
    title: "Filme A",
    posterPath: "/a.jpg",
    backdropPath: null,
    overview: "",
    year: "2020",
    rating: 8.4,
  },
  {
    id: 2,
    mediaType: "tv",
    title: "Série B",
    posterPath: null,
    backdropPath: null,
    overview: "",
    year: "2021",
    rating: null,
  },
];

test("TitleGrid renderiza um card por item com link para a página de detalhe", () => {
  render(<TitleGrid items={items} />);
  expect(screen.getByRole("link", { name: /filme a/i })).toHaveAttribute(
    "href",
    "/title/movie/1",
  );
  expect(screen.getByRole("link", { name: /série b/i })).toHaveAttribute(
    "href",
    "/title/tv/2",
  );
});

test("TitleGrid mostra estado vazio quando não há itens", () => {
  render(<TitleGrid items={[]} />);
  expect(screen.getByText(/nenhum título encontrado/i)).toBeInTheDocument();
});
