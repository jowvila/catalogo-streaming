import { render, screen } from "@testing-library/react";
import HomeTabs from "@/components/HomeTabs";

test("HomeTabs linka as três abas e marca a ativa", () => {
  render(<HomeTabs active="want" />);
  expect(screen.getByRole("link", { name: "Catálogo" })).toHaveAttribute(
    "href",
    "/",
  );
  expect(
    screen.getByRole("link", { name: "Quero assistir" }),
  ).toHaveAttribute("href", "/?lista=quero");
  expect(
    screen.getByRole("link", { name: "Quero assistir" }),
  ).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Já assisti" })).toHaveAttribute(
    "href",
    "/?lista=assisti",
  );
});

test("HomeTabs marca 'Catálogo' quando active é null", () => {
  render(<HomeTabs active={null} />);
  expect(screen.getByRole("link", { name: "Catálogo" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
