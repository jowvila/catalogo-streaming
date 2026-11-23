"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar({
  initialQuery = "",
}: {
  initialQuery?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const q = query.trim();
        if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
      }}
      className="flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3 py-1.5"
    >
      <span aria-hidden="true" className="text-sm text-zinc-400">
        ⌕
      </span>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar"
        aria-label="Buscar filmes e séries"
        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
      />
    </form>
  );
}
