"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/auth-routes";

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
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link href="/lists" className="font-medium">
          Minhas listas
        </Link>
        <button
          type="button"
          onClick={async () => {
            await createClient().auth.signOut();
            window.location.href = "/";
          }}
          className="text-zinc-600 hover:underline dark:text-zinc-400"
        >
          Sair
        </button>
      </div>
    );
  }

  return (
    <Link href="/login" className="text-sm font-medium">
      Entrar
    </Link>
  );
}
