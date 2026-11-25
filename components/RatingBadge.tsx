type Size = "sm" | "md";

const SIZES: Record<Size, string> = {
  sm: "gap-0.5 px-1.5 py-0.5 text-[0.65rem]",
  md: "gap-1 px-2 py-0.5 text-xs",
};

/**
 * Pílula dourada com a nota média do TMDB (0–10).
 * Não renderiza nada quando não há nota (título sem votos).
 */
export default function RatingBadge({
  value,
  size = "md",
  className = "",
}: {
  value: number | null;
  size?: Size;
  className?: string;
}) {
  if (value == null) return null;

  const label = value.toFixed(1);

  return (
    <span
      className={`inline-flex items-center rounded-full bg-amber-400 font-bold text-black shadow-sm ${SIZES[size]} ${className}`}
      aria-label={`Nota ${label} de 10`}
      title="Nota média do público (TMDB)"
    >
      <span aria-hidden="true">★</span>
      <span>{label}</span>
    </span>
  );
}
