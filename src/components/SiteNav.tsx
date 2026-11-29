import Link from "next/link";
import { CalendarClock, LayoutGrid } from "lucide-react";

export function SiteNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-white">
            <LayoutGrid className="h-4 w-4" aria-hidden />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Bella Vista
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/reservierungen"
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 font-medium text-foreground transition-colors hover:bg-surface"
          >
            <CalendarClock className="h-4 w-4" aria-hidden />
            Tische & Reservierungen
          </Link>
        </nav>
      </div>
    </header>
  );
}
