import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import TitleCard from "@/components/TitleCard";
import type { CatalogItem } from "@/lib/tmdb-types";

vi.mock("@/app/actions/lists", () => ({
  setStatusAction: vi.fn(),
  removeAction: vi.fn(),
}));

const item: CatalogItem = {
  id: 1,
  mediaType: "movie",
  title: "Filme A",
  posterPath: "/a.jpg",
  backdropPath: null,
  overview: "",
  year: "2020",
  rating: 7.5,
};

test("TitleCard sem loggedIn não mostra o controle de marcar", () => {
  render(<TitleCard item={item} />);
  expect(
    screen.queryByRole("button", { name: /adicionar à lista/i }),
  ).toBeNull();
  expect(
    screen.queryByRole("link", { name: /entrar para marcar/i }),
  ).toBeNull();
});

test("TitleCard com loggedIn mostra o controle de marcar", () => {
  render(<TitleCard item={item} loggedIn={true} status={null} />);
  expect(
    screen.getByRole("button", { name: /adicionar à lista/i }),
  ).toBeInTheDocument();
});
