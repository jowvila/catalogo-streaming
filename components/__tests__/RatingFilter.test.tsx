import { render, screen } from "@testing-library/react";
import RatingFilter from "@/components/RatingFilter";

test("RatingFilter linka cada faixa e marca a ativa", () => {
  render(<RatingFilter active={8} />);
  expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute(
    "href",
    "/",
  );
  expect(screen.getByRole("link", { name: "8+" })).toHaveAttribute(
    "href",
    "/?nota=8",
  );
  expect(screen.getByRole("link", { name: "8+" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("link", { name: "7+" })).not.toHaveAttribute(
    "aria-current",
  );
});

test("RatingFilter marca 'Todos' quando active é null", () => {
  render(<RatingFilter active={null} />);
  expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
