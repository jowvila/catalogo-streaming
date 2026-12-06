import { fireEvent, render, screen } from "@testing-library/react";
import TrailerButton from "@/components/TrailerButton";

test("TrailerButton não renderiza nada sem trailer", () => {
  const { container } = render(<TrailerButton youtubeKey={null} />);
  expect(container).toBeEmptyDOMElement();
});

test("ao clicar, abre o modal com o embed do youtube-nocookie", () => {
  render(<TrailerButton youtubeKey="ZZZ" />);
  fireEvent.click(screen.getByRole("button", { name: /assistir trailer/i }));
  const iframe = document.querySelector("iframe");
  expect(iframe?.getAttribute("src") ?? "").toContain(
    "youtube-nocookie.com/embed/ZZZ",
  );
});

test("fecha no clique fora", () => {
  render(<TrailerButton youtubeKey="ZZZ" />);
  fireEvent.click(screen.getByRole("button", { name: /assistir trailer/i }));
  fireEvent.click(screen.getByRole("dialog"));
  expect(document.querySelector("iframe")).toBeNull();
});
