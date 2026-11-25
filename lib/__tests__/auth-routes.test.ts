import { afterEach, expect, test } from "vitest";
import { safeRedirect, supabaseConfigured } from "@/lib/auth-routes";

test("safeRedirect mantém caminhos internos e rejeita externos", () => {
  expect(safeRedirect("/title/movie/1")).toBe("/title/movie/1");
  expect(safeRedirect("/?lista=quero")).toBe("/?lista=quero");
  expect(safeRedirect(null)).toBe("/");
  expect(safeRedirect(undefined)).toBe("/");
  expect(safeRedirect("http://evil.com")).toBe("/");
  expect(safeRedirect("//evil.com")).toBe("/");
  expect(safeRedirect(["/x"])).toBe("/");
});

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
