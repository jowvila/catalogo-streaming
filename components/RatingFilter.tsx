import Link from "next/link";
import { RATING_PRESETS, type Nota } from "@/lib/rating-filter";

export default function RatingFilter({ active }: { active: Nota | null }) {
  const base =
    "rounded-full px-4 py-1.5 text-sm font-medium transition-colors";
  const on = "bg-white text-black";
  const off = "border border-white/15 text-zinc-300 hover:bg-white/10";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm text-zinc-400">Nota:</span>
      <Link
        href="/"
        scroll={false}
        aria-current={active === null ? "page" : undefined}
        className={`${base} ${active === null ? on : off}`}
      >
        Todos
      </Link>
      {RATING_PRESETS.map((n) => (
        <Link
          key={n}
          href={`/?nota=${n}`}
          scroll={false}
          aria-current={active === n ? "page" : undefined}
          className={`${base} ${active === n ? on : off}`}
        >
          {n}+
        </Link>
      ))}
    </div>
  );
}
