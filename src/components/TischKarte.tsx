// Eine Tischkarte der Übersicht: Tisch, Plätze, Bereich und Tagesreservierungen.

import { Armchair, CircleSlash, Clock, Users } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { formatZeit } from "@/lib/datum";
import type { TischMitReservierungen } from "@/lib/daten";
import {
  aktuelleReservierung,
  naechsteReservierung,
  noShowFaellig,
  RESERVIERUNG_STATUS,
  type ReservierungsZeit,
} from "@/lib/reservierung";

const statusFarbe: Record<string, "gruen" | "gelb" | "rot" | "grau" | "accent"> = {
  [RESERVIERUNG_STATUS.bestaetigt]: "accent",
  [RESERVIERUNG_STATUS.gesetzt]: "gruen",
  [RESERVIERUNG_STATUS.storniert]: "rot",
  [RESERVIERUNG_STATUS.noShow]: "grau",
};

const statusLabel: Record<string, string> = {
  [RESERVIERUNG_STATUS.bestaetigt]: "Bestätigt",
  [RESERVIERUNG_STATUS.gesetzt]: "Besetzt",
  [RESERVIERUNG_STATUS.storniert]: "Storniert",
  [RESERVIERUNG_STATUS.noShow]: "No-show",
};

export function TischKarte({
  tisch,
  jetzt,
}: {
  tisch: TischMitReservierungen;
  jetzt: Date;
}) {
  const zeitReservierungen: ReservierungsZeit[] = tisch.reservierungen.map((r) => ({
    id: r.id,
    zeitpunkt: r.zeitpunkt,
    status: r.status,
  }));
  const aktuelle = aktuelleReservierung(zeitReservierungen, jetzt);
  const naechste = naechsteReservierung(zeitReservierungen, jetzt);
  const belegt = aktuelle !== null;

  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              belegt ? "bg-accent/12 text-accent-strong" : "bg-background text-muted"
            }`}
          >
            <Armchair className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="font-display text-xl font-semibold leading-none">
              Tisch {tisch.tischNummer}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
              <Users className="h-3.5 w-3.5" aria-hidden />
              {tisch.platzanzahl} Plätze · {tisch.bereich}
            </p>
          </div>
        </div>
        {belegt ? (
          <Badge farbe="accent">Besetzt</Badge>
        ) : (
          <Badge farbe="gruen">Frei</Badge>
        )}
      </div>

      {tisch.reservierungen.length === 0 ? (
        <p className="rounded-xl bg-background/60 px-3 py-2.5 text-xs text-muted">
          Heute keine Reservierung.
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {tisch.reservierungen.map((r) => {
            const vergangen =
              r.status === RESERVIERUNG_STATUS.bestaetigt &&
              noShowFaellig(r.zeitpunkt, jetzt);
            return (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-background/60 px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden />
                  <span className="tabular-nums text-sm font-medium">
                    {formatZeit(r.zeitpunkt)}
                  </span>
                  <span className="truncate text-xs text-muted">
                    {r.personenanzahl} Pers.
                    {r.gastName ? ` · ${r.gastName}` : " · anonym"}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {vergangen ? (
                    <Badge farbe="gelb">No-show fällig</Badge>
                  ) : null}
                  <Badge farbe={statusFarbe[r.status] ?? "neutral"}>
                    {statusLabel[r.status] ?? r.status}
                  </Badge>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {naechste ? (
        <p className="text-xs text-muted">
          Nächste Reservierung um{" "}
          <span className="tabular-nums font-medium text-foreground">
            {formatZeit(naechste.zeitpunkt)}
          </span>
          .
        </p>
      ) : (
        <p className="inline-flex items-center gap-1.5 text-xs text-muted">
          <CircleSlash className="h-3.5 w-3.5" aria-hidden />
          Keine weitere Reservierung heute.
        </p>
      )}
    </Card>
  );
}
