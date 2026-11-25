import { parseNota } from "@/lib/rating-filter";

test("parseNota aceita 7/8/9 e rejeita o resto", () => {
  expect(parseNota("7")).toBe(7);
  expect(parseNota("8")).toBe(8);
  expect(parseNota("9")).toBe(9);
  expect(parseNota("10")).toBeNull();
  expect(parseNota("foo")).toBeNull();
  expect(parseNota(undefined)).toBeNull();
  expect(parseNota(["8"])).toBeNull();
});
