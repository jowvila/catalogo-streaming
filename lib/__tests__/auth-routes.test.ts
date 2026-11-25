import { afterEach, expect, test } from "vitest";
import { supabaseConfigured } from "@/lib/auth-routes";

const OLD_ENV = process.env;
afterEach(() => {
  process.env = OLD_ENV;
});

test("supabaseConfigured reflete a presença das envs", () => {
  process.env = {
    ...OLD_ENV,
    NEXT_PUBLIC_SUPABASE_URL: "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  };
  expect(supabaseConfigured()).toBe(false);

  process.env = {
    ...OLD_ENV,
    NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
  };
  expect(supabaseConfigured()).toBe(true);
});
