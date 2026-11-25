"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseConfigured } from "@/lib/auth-routes";
import { createClient } from "@/lib/supabase/client";

export default function AuthButtons() {
  const configured = supabaseConfigured();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null),
    );
    return () => subscription.unsubscribe();
  }, [configured]);

  if (user) {
    const label = user.email ?? "Conta";
    return (
      <div className="flex items-center gap-3 text-sm">
        <span className="hidden max-w-[12rem] truncate text-zinc-300 sm:inline">
          {label}
        </span>
        <button
          type="button"
          onClick={async () => {
            await createClient().auth.signOut();
            window.location.href = "/";
          }}
          className="text-zinc-400 transition-colors hover:text-white"
        >
          Sair
        </button>
      </div>
    );
  }

  return (
    <Link href="/login" className="text-sm font-medium hover:text-white">
      Entrar
    </Link>
  );
}
