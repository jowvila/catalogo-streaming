"use client";

export default function RatingStars({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number | null) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}`}
          onClick={() => onChange(n)}
          className={n <= value ? "text-yellow-500" : "text-zinc-400"}
        >
          ★
        </button>
      ))}
      {value > 0 && (
        <button
          type="button"
          aria-label="Limpar nota"
          onClick={() => onChange(null)}
          className="ml-2 text-xs text-zinc-500 hover:underline"
        >
          Limpar
        </button>
      )}
    </div>
  );
}
