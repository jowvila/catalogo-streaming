"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function signIn() {
    const { error } = await createClient().auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setMessage(error.message);
      return;
    }
    window.location.href = "/";
  }

  async function signUp() {
    const { error } = await createClient().auth.signUp({ email, password });
    setMessage(
      error ? error.message : "Conta criada. Verifique seu e-mail para confirmar.",
    );
  }

  async function signInWithGoogle() {
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-2xl font-semibold">Entrar</h1>
      <form
        className="mt-6 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void signIn();
        }}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="E-mail"
          aria-label="E-mail"
          className="rounded-md border border-black/10 px-3 py-2 dark:border-white/15 dark:bg-zinc-900"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Senha"
          aria-label="Senha"
          className="rounded-md border border-black/10 px-3 py-2 dark:border-white/15 dark:bg-zinc-900"
        />
        <button
          type="submit"
          className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-zinc-900"
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => void signUp()}
          className="rounded-md border border-black/10 px-4 py-2 dark:border-white/15"
        >
          Criar conta
        </button>
      </form>

      <div className="my-4 text-center text-sm text-zinc-500">ou</div>

      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        className="w-full rounded-md border border-black/10 px-4 py-2 dark:border-white/15"
      >
        Entrar com Google
      </button>

      {message && (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
      )}
    </main>
  );
}
