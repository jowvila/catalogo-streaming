import { render, screen } from "@testing-library/react";
import SiteHeader from "@/components/SiteHeader";

test("o cabeçalho mostra o nome do app", () => {
  render(<SiteHeader />);
  expect(screen.getByText(/catálogo de streaming/i)).toBeInTheDocument();
});
