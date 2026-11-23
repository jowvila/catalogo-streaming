import Image from "next/image";
import { posterUrl } from "@/lib/images";
import type { Provider } from "@/lib/tmdb-types";

export default function ProviderList({ providers }: { providers: Provider[] }) {
  if (providers.length === 0) {
    return (
      <p className="text-zinc-400">Indisponível no Brasil por assinatura.</p>
    );
  }
  return (
    <ul className="flex flex-wrap gap-2.5">
      {providers.map((provider) => {
        const logo = posterUrl(provider.logoPath, "w92");
        return (
          <li
            key={provider.id}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 backdrop-blur-sm"
          >
            {logo && (
              <Image
                src={logo}
                alt=""
                width={28}
                height={28}
                className="rounded-full"
              />
            )}
            <span className="text-sm font-medium">{provider.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
