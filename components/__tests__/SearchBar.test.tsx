import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import SearchBar from "@/components/SearchBar";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

test("SearchBar navega para /search com a query ao enviar", () => {
  render(<SearchBar />);
  const input = screen.getByRole("searchbox");
  fireEvent.change(input, { target: { value: "matrix" } });
  fireEvent.submit(input.closest("form")!);
  expect(push).toHaveBeenCalledWith("/search?q=matrix");
});
