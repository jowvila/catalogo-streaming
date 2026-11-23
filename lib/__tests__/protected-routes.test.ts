import { isProtectedPath } from "@/lib/auth-routes";

test("isProtectedPath protege /lists e libera o catálogo", () => {
  expect(isProtectedPath("/lists")).toBe(true);
  expect(isProtectedPath("/lists/anything")).toBe(true);
  expect(isProtectedPath("/")).toBe(false);
  expect(isProtectedPath("/title/movie/1")).toBe(false);
  expect(isProtectedPath("/login")).toBe(false);
});
