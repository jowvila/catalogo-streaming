import Link from "next/link";
import AuthButtons from "./AuthButtons";

export default function SiteHeader() {
  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Catálogo de Streaming
        </Link>
        <AuthButtons />
      </div>
    </header>
  );
}
