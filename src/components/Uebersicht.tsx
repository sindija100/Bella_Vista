// Dynamischer Teil der Übersicht: liest Standort, Tag, Mitarbeiter-Kontext
// und lädt Tische + Reservierungen. Läuft innerhalb einer Suspense-Grenze.

import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { ReservierungForm } from "@/components/ReservierungForm";
import { TischKarte } from "@/components/TischKarte";
import { getStandorte, getTischeMitReservierungen } from "@/lib/daten";
import { getAktuellerMitarbeiter, zugaenglicheStandorte } from "@/lib/kontext";
import { berlinerTag, formatTagLang, relativerTag, tagGrenzen } from "@/lib/datum";

function alsText(wert: string | string[] | undefined): string | undefined {
  return Array.isArray(wert) ? wert[0] : wert;
}

function verschiebeTag(tag: string, tage: number): string {
  const datum = new Date(`${tag}T12:00`);
  datum.setDate(datum.getDate() + tage);
  return berlinerTag(datum);
}

function href(standortId: number, tag: string): string {
  return `/reservierungen?standort=${standortId}&tag=${tag}`;
}

export async function Uebersicht({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Zeitabhängige Anzeige (Heute/Tag): erst zur Anfragezeit rendern, nicht im Prerender.
  await connection();

  const params = await searchParams;
  const [mitarbeiter, alleStandorte] = await Promise.all([
    getAktuellerMitarbeiter(),
    getStandorte(),
  ]);

  const zugang = zugaenglicheStandorte(
    mitarbeiter,
    alleStandorte.map((s) => s.id),
  );
  const sichtbareStandorte = alleStandorte.filter((s) => zugang.includes(s.id));

  const gewuenschterStandort = Number(alsText(params.standort));
  const standort =
    sichtbareStandorte.find((s) => s.id === gewuenschterStandort) ??
    sichtbareStandorte[0];

  const tag = alsText(params.tag) ?? berlinerTag(new Date());

  if (!standort) {
    return (
      <p className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
        Für dieses Konto ist kein Standort freigeschaltet.
      </p>
    );
  }

  const tische = await getTischeMitReservierungen(standort.id, tagGrenzen(tag));
  const jetzt = new Date();

  const innen = tische.filter((t) => t.bereich === "innen");
  const aussen = tische.filter((t) => t.bereich !== "innen");

  const formTische = tische.map((t) => ({
    id: t.id,
    tischNummer: t.tischNummer,
    platzanzahl: t.platzanzahl,
    bereich: t.bereich,
    reservierungen: t.reservierungen.map((r) => ({
      zeitpunkt: r.zeitpunkt.toISOString(),
      status: r.status,
    })),
  }));

  const belegt = tische.filter((t) =>
    t.reservierungen.some(
      (r) =>
        (r.status === "bestätigt" || r.status === "gesetzt") &&
        r.zeitpunkt <= jetzt &&
        jetzt < new Date(r.zeitpunkt.getTime() + 120 * 60_000),
    ),
  ).length;

  return (
    <div className="flex flex-col gap-8">
      {/* Standort-Umschalter */}
      <div className="flex flex-wrap items-center gap-2">
        {sichtbareStandorte.map((s) => {
          const aktiv = s.id === standort.id;
          return (
            <Link
              key={s.id}
              href={href(s.id, tag)}
              aria-current={aktiv ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                aktiv
                  ? "border-accent bg-accent text-white"
                  : "border-border bg-surface text-foreground hover:bg-background"
              }`}
            >
              <MapPin className="h-4 w-4" aria-hidden />
              {s.name}
            </Link>
          );
        })}
        {mitarbeiter ? (
          <Badge farbe="grau" className="ml-auto">
            {mitarbeiter.name} · {mitarbeiter.rolle}
          </Badge>
        ) : null}
      </div>

      {/* Tagesnavigation + Kennzahlen */}
      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-background text-muted">
            <CalendarDays className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="font-display text-xl font-semibold leading-none">
              {relativerTag(tag, jetzt)}
            </p>
            <p className="mt-1 text-xs text-muted">{formatTagLang(new Date(`${tag}T12:00`))}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-1 hidden text-xs text-muted sm:inline">
            {belegt} von {tische.length} Tischen belegt
          </span>
          <Link
            href={href(standort.id, verschiebeTag(tag, -1))}
            aria-label="Vorheriger Tag"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:bg-background hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href={href(standort.id, berlinerTag(jetzt))}
            className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium transition-colors hover:bg-background"
          >
            Heute
          </Link>
          <Link
            href={href(standort.id, verschiebeTag(tag, 1))}
            aria-label="Nächster Tag"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:bg-background hover:text-foreground"
          >
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </Card>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Tische */}
        <div className="flex flex-col gap-8">
          {tische.length === 0 ? (
            <Card className="p-8 text-sm text-muted">
              Für {standort.name} sind noch keine Tische angelegt.
            </Card>
          ) : (
            <>
              {innen.length > 0 ? (
                <section className="flex flex-col gap-4">
                  <h2 className="text-sm font-medium uppercase tracking-wider text-muted">
                    Innen · {innen.length}
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {innen.map((tisch) => (
                      <TischKarte key={tisch.id} tisch={tisch} jetzt={jetzt} />
                    ))}
                  </div>
                </section>
              ) : null}
              {aussen.length > 0 ? (
                <section className="flex flex-col gap-4">
                  <h2 className="text-sm font-medium uppercase tracking-wider text-muted">
                    Außen · {aussen.length}
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {aussen.map((tisch) => (
                      <TischKarte key={tisch.id} tisch={tisch} jetzt={jetzt} />
                    ))}
                  </div>
                </section>
              ) : null}
            </>
          )}
        </div>

        {/* Formular */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card className="flex flex-col gap-5 p-6">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                Reservierung anlegen
              </h2>
              <p className="mt-1 text-sm text-muted">
                Freie Tische für {standort.name}. Belegte Tische werden im
                Zwei-Stunden-Fenster nicht angeboten.
              </p>
            </div>
            <ReservierungForm
              standortId={standort.id}
              standortName={standort.name}
              tag={tag}
              tische={formTische}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
