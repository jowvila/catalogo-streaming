export function isProtectedPath(pathname: string): boolean {
  return pathname === "/lists" || pathname.startsWith("/lists/");
}

export function supabaseConfigured(): boolean {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
