import { render, screen } from "@testing-library/react";
import ProviderList from "@/components/ProviderList";
import type { Provider } from "@/lib/tmdb-types";

test("ProviderList lista os streamings quando há providers", () => {
  const providers: Provider[] = [
    { id: 8, name: "Netflix", logoPath: "/n.jpg" },
    { id: 337, name: "Disney Plus", logoPath: null },
  ];
  render(<ProviderList providers={providers} />);
  expect(screen.getByText("Netflix")).toBeInTheDocument();
  expect(screen.getByText("Disney Plus")).toBeInTheDocument();
});

test("ProviderList mostra aviso quando não há provider de assinatura no BR", () => {
  render(<ProviderList providers={[]} />);
  expect(
    screen.getByText(/indispon[ií]vel no brasil por assinatura/i),
  ).toBeInTheDocument();
});
