"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthButtons from "./AuthButtons";
import SearchBar from "./SearchBar";

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-[#0b0b0f]/95 backdrop-blur"
          : "border-b border-transparent bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-5">
          <Link
            href="/"
            className="font-title text-2xl uppercase tracking-wide text-accent drop-shadow"
          >
            Catálogo
          </Link>
          <nav className="hidden gap-4 text-sm text-zinc-300 sm:flex">
            <Link href="/" className="transition-colors hover:text-white">
              Início
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-32 sm:w-64">
            <SearchBar />
          </div>
          <AuthButtons />
        </div>
      </div>
    </header>
  );
}
