import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseLista, statusKey } from "@/lib/lists-types";

test("statusKey compõe media:id", () => {
  expect(statusKey("movie", 603)).toBe("movie:603");
  expect(statusKey("tv", 42)).toBe("tv:42");
});

test("parseLista mapeia quero/assisti e rejeita o resto", () => {
  expect(parseLista("quero")).toBe("want");
  expect(parseLista("assisti")).toBe("watched");
  expect(parseLista("foo")).toBeNull();
  expect(parseLista(undefined)).toBeNull();
  expect(parseLista(["quero"])).toBeNull();
});

test("a migration troca status via ON CONFLICT sem duplicar e só tem want/watched", () => {
  const sql = readFileSync(
    join(process.cwd(), "supabase/migrations/0001_list_items.sql"),
    "utf8",
  );
  expect(sql).toMatch(
    /on conflict\s*\(\s*user_id\s*,\s*tmdb_id\s*,\s*media_type\s*\)\s*do update/i,
  );
  expect(sql).toMatch(/check \(status in \('want', 'watched'\)\)/i);
  expect(sql.toLowerCase()).not.toContain("rating");
});
