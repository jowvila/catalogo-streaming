export default function Loading() {
  return (
    <div className="animate-pulse pb-12">
      <div className="relative min-h-[82vh] bg-gradient-to-b from-zinc-900 to-[color:var(--background)]">
        <div className="absolute bottom-24 left-4 max-w-md sm:left-6">
          <div className="h-6 w-40 rounded bg-zinc-800" />
          <div className="mt-4 h-12 w-72 rounded bg-zinc-800" />
          <div className="mt-4 h-4 w-80 rounded bg-zinc-800" />
          <div className="mt-2 h-4 w-64 rounded bg-zinc-800" />
          <div className="mt-6 flex gap-3">
            <div className="h-11 w-36 rounded-md bg-zinc-800" />
            <div className="h-11 w-44 rounded-md bg-zinc-800" />
          </div>
        </div>
      </div>
      <div className="-mt-10 flex flex-col gap-8">
        {[0, 1, 2].map((row) => (
          <div key={row}>
            <div className="mb-3 ml-4 h-5 w-52 rounded bg-zinc-800 sm:ml-6" />
            <div className="flex gap-2.5 overflow-hidden px-4 sm:px-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-video w-[44vw] max-w-[260px] shrink-0 rounded-lg bg-zinc-800 sm:w-56"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
