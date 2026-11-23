import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import RatingStars from "@/components/RatingStars";

test("RatingStars dispara onChange com a estrela clicada", () => {
  const onChange = vi.fn();
  render(<RatingStars value={0} onChange={onChange} />);
  fireEvent.click(screen.getByRole("button", { name: /^3 estrelas$/i }));
  expect(onChange).toHaveBeenCalledWith(3);
});

test("RatingStars permite limpar a nota (opcional)", () => {
  const onChange = vi.fn();
  render(<RatingStars value={3} onChange={onChange} />);
  fireEvent.click(screen.getByRole("button", { name: /limpar/i }));
  expect(onChange).toHaveBeenCalledWith(null);
});
