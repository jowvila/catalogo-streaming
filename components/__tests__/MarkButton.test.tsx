import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import MarkButton from "@/components/MarkButton";

vi.mock("@/app/actions/lists", () => ({
  setStatusAction: vi.fn(),
  removeAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/title/movie/603",
}));

const ITEM = {
  tmdbId: 603,
  mediaType: "movie" as const,
  title: "Matrix",
  posterPath: "/p.jpg",
};

test("MarkButton marca a opção do estado atual", () => {
  render(<MarkButton item={ITEM} current="want" loggedIn={true} />);
  fireEvent.click(screen.getByRole("button", { name: /adicionar à lista/i }));
  expect(
    screen.getByRole("menuitem", { name: "Quero assistir" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("menuitem", { name: "Já assisti" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

test("MarkButton deslogado leva ao login mantendo a origem", () => {
  render(<MarkButton item={ITEM} current={null} loggedIn={false} />);
  expect(screen.getByRole("link", { name: /entrar/i })).toHaveAttribute(
    "href",
    "/login?redirect=%2Ftitle%2Fmovie%2F603",
  );
});
