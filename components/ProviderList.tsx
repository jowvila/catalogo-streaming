import Image from "next/image";
import { posterUrl } from "@/lib/tmdb";
import type { Provider } from "@/lib/tmdb-types";

export default function ProviderList({ providers }: { providers: Provider[] }) {
  if (providers.length === 0) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        Indisponível no Brasil por assinatura.
      </p>
    );
  }
  return (
    <ul className="flex flex-wrap gap-3">
      {providers.map((provider) => {
        const logo = posterUrl(provider.logoPath, "w92");
        return (
          <li
            key={provider.id}
            className="flex items-center gap-2 rounded-md border border-black/10 px-2 py-1 dark:border-white/15"
          >
            {logo && (
              <Image
                src={logo}
                alt=""
                width={24}
                height={24}
                className="rounded"
              />
            )}
            <span className="text-sm">{provider.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
