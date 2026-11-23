import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import SiteHeader from "@/components/SiteHeader";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

test("o cabeçalho mostra o nome do app", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: /catálogo/i })).toBeInTheDocument();
});
