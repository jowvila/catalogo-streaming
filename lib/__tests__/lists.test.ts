import { readFileSync } from "node:fs";
import { join } from "node:path";
import { groupByStatus } from "@/lib/lists-types";
import type { ListItem } from "@/lib/lists-types";

const base = {
  mediaType: "movie" as const,
  title: "X",
  posterPath: null,
  rating: null,
};

test("groupByStatus separa em want/watching/watched", () => {
  const items: ListItem[] = [
    { ...base, tmdbId: 1, status: "want" },
    { ...base, tmdbId: 2, mediaType: "tv", status: "watched", rating: 5 },
    { ...base, tmdbId: 3, status: "watching" },
  ];
  const groups = groupByStatus(items);
  expect(groups.want.map((i) => i.tmdbId)).toEqual([1]);
  expect(groups.watching.map((i) => i.tmdbId)).toEqual([3]);
  expect(groups.watched.map((i) => i.tmdbId)).toEqual([2]);
});

test("groupByStatus devolve as três chaves mesmo vazias", () => {
  expect(groupByStatus([])).toEqual({ want: [], watching: [], watched: [] });
});

test("a migration faz upsert de status via ON CONFLICT sem sobrescrever o rating", () => {
  const sql = readFileSync(
    join(process.cwd(), "supabase/migrations/0001_list_items.sql"),
    "utf8",
  );
  expect(sql).toMatch(
    /on conflict\s*\(\s*user_id\s*,\s*tmdb_id\s*,\s*media_type\s*\)\s*do update/i,
  );
  const afterDoUpdate = sql.toLowerCase().split("do update set")[1] ?? "";
  const setClause = afterDoUpdate.split(";")[0];
  expect(setClause).not.toContain("rating");
});
