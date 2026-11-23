"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 text-center">
      <h2 className="text-xl font-semibold">Algo deu errado</h2>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Não foi possível carregar os dados agora. Tente novamente em instantes.
      </p>
      <button
        onClick={reset}
        className="mt-4 rounded-md bg-zinc-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-zinc-900"
      >
        Tentar de novo
      </button>
    </main>
  );
}
