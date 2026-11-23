import Link from "next/link";
import SearchBar from "./SearchBar";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-gradient-to-b from-black/90 via-black/70 to-black/30 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-5">
          <Link
            href="/"
            className="font-title text-2xl uppercase tracking-wide text-accent"
          >
            Catálogo
          </Link>
          <nav className="hidden gap-4 text-sm text-zinc-300 sm:flex">
            <Link href="/" className="hover:text-white">
              Início
            </Link>
          </nav>
        </div>
        <div className="w-40 sm:w-72">
          <SearchBar />
        </div>
      </div>
    </header>
  );
}
