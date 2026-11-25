"use client";

import { createClient } from "@/lib/supabase/client";

export default function LoginForm({ redirect }: { redirect: string }) {
  async function signInWithGoogle() {
    const callback = `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(
      redirect,
    )}`;
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback },
    });
  }

  return (
    <button
      type="button"
      onClick={() => void signInWithGoogle()}
      className="mt-6 w-full rounded-md bg-white px-4 py-2.5 font-semibold text-black transition-colors hover:bg-white/85"
    >
      Entrar com Google
    </button>
  );
}
