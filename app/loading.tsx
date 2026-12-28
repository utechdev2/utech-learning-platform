export default function Loading() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[var(--canvas)] px-6"
      role="status"
      aria-live="polite"
      aria-label="Loading UTECH Learning Hub"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-6 flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 rounded-2xl border border-blue-100 bg-white shadow-sm" />
          <span className="relative text-xl font-extrabold tracking-tight text-[var(--navy)]">
            U
          </span>
          <span className="absolute -inset-1 animate-spin rounded-[1.15rem] border-2 border-transparent border-t-[var(--blue)] border-r-[var(--blue)]" />
        </div>

        <p className="text-sm font-semibold tracking-wide text-[var(--ink)]">
          UTECH Learning Hub
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Getting things ready for you…
        </p>

        <div className="mt-6 h-1 w-32 overflow-hidden rounded-full bg-blue-100">
          <div className="h-full w-1/2 animate-[loading-progress_1.4s_ease-in-out_infinite] rounded-full bg-[var(--blue)]" />
        </div>
      </div>
      <style>{`
        @keyframes loading-progress {
          0% { transform: translateX(-110%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(220%); }
        }
      `}</style>
    </main>
  );
}
