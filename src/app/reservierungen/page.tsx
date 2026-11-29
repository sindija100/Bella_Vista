import { Suspense } from "react";
import { MapPin } from "lucide-react";
import { Badge, PageHeader } from "@/components/ui";
import { Uebersicht } from "@/components/Uebersicht";

export const metadata = {
  title: "Tische & Reservierungen · Bella Vista",
};

export default function ReservierungenPage(props: PageProps<"/reservierungen">) {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-12 sm:py-16">
      <PageHeader
        eyebrow={
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium tracking-wide text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            F-001 · Tische & Reservierungen
          </span>
        }
        titel="Tische & Reservierungen"
        beschreibung="Standortübergreifender Überblick über Tische und Reservierungen. Beide Standorte auf einen Blick, Doppelbuchungen werden im Zwei-Stunden-Fenster verhindert."
        aktionen={
          <Badge farbe="accent" className="px-3 py-1.5">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            Kreuzberg & Spandau
          </Badge>
        }
      />

      <div className="mt-10">
        <Suspense
          fallback={
            <div className="flex flex-col gap-4">
              <div className="h-10 w-56 animate-pulse rounded-full bg-border/60" />
              <div className="h-20 animate-pulse rounded-2xl bg-border/40" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
                <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
                <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
                <div className="h-40 animate-pulse rounded-2xl bg-border/40" />
              </div>
            </div>
          }
        >
          <Uebersicht searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
