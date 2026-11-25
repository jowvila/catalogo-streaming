import LoginForm from "@/components/LoginForm";
import { safeRedirect } from "@/lib/auth-routes";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const redirect = safeRedirect((await searchParams).redirect);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-sm flex-col items-center justify-center px-4 py-12 text-center">
      <h1 className="font-title text-3xl uppercase tracking-wide">Entrar</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Entre com o Google para montar suas listas de filmes e séries.
      </p>
      <LoginForm redirect={redirect} />
    </main>
  );
}
