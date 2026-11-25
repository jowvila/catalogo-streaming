import { render, screen } from "@testing-library/react";
import TitleRow from "@/components/TitleRow";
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
    rating: 7.5,
  },
];

test("TitleRow mostra o título da fileira e um card com link por item", () => {
  render(<TitleRow title="Populares" items={items} />);
  expect(
    screen.getByRole("heading", { name: /populares/i }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /filme a/i })).toHaveAttribute(
    "href",
    "/title/movie/1",
  );
});

test("TitleRow não renderiza nada quando não há itens", () => {
  const { container } = render(<TitleRow title="Vazia" items={[]} />);
  expect(container).toBeEmptyDOMElement();
});
