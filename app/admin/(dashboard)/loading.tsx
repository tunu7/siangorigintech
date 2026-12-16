// Shown instantly under the persistent header while a page's data loads.
export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading"
      className="animate-pulse px-5 py-8 lg:px-10"
    >
      <div className="h-3 w-20 rounded bg-paper-deep" />
      <div className="mt-3 h-8 w-56 rounded bg-paper-deep" />

      <div className="mt-8 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-24 rounded-xl border border-line bg-white"
          />
        ))}
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-line bg-white">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-line px-4 py-4 last:border-0"
          >
            <div className="h-4 w-40 rounded bg-paper-deep" />
            <div className="h-4 flex-1 rounded bg-paper-deep" />
            <div className="h-4 w-24 rounded bg-paper-deep" />
          </div>
        ))}
      </div>
    </main>
  );
}
