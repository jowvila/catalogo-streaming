"use client";

import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  async function signInWithGoogle() {
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-sm flex-col items-center justify-center px-4 py-12 text-center">
      <h1 className="font-title text-3xl uppercase tracking-wide">Entrar</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Entre com o Google para montar suas listas de filmes e séries.
      </p>
      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        className="mt-6 w-full rounded-md bg-white px-4 py-2.5 font-semibold text-black transition-colors hover:bg-white/85"
      >
        Entrar com Google
      </button>
    </main>
  );
}
