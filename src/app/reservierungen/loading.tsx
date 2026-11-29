export default function Laden() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:py-16">
      <div className="h-4 w-40 animate-pulse rounded-full bg-border/60" />
      <div className="mt-6 h-12 w-80 animate-pulse rounded-2xl bg-border/50" />
      <div className="mt-10 flex flex-col gap-4">
        <div className="h-10 w-56 animate-pulse rounded-full bg-border/60" />
        <div className="h-20 animate-pulse rounded-2xl bg-border/40" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
          <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
          <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
          <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
        </div>
      </div>
    </div>
  );
}
