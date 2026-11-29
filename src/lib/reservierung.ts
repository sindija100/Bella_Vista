// Fachliche Regeln rund um Reservierungen (SPEC_v1.md).
// Bewusst als reine Funktionen ohne Datenbank, damit sie testbar sind.

/** BR1: Eine Reservierung blockiert den Tisch zwei Stunden ab Reservierungszeit. */
export const BLOCKDAUER_MINUTEN = 120;

/** BR1: Ohne Meldung gilt ein Gast nach 30 Minuten als No-show. */
export const NO_SHOW_MINUTEN = 30;

export const RESERVIERUNG_STATUS = {
  bestaetigt: "bestätigt",
  gesetzt: "gesetzt",
  storniert: "storniert",
  noShow: "no-show",
} as const;

export type ReservierungStatus =
  (typeof RESERVIERUNG_STATUS)[keyof typeof RESERVIERUNG_STATUS];

/** Status, die einen Tisch blockieren. Storno und No-show geben den Tisch frei (BR1/BR4). */
export const BLOCKIERENDE_STATUS: ReservierungStatus[] = [
  RESERVIERUNG_STATUS.bestaetigt,
  RESERVIERUNG_STATUS.gesetzt,
];

export interface Zeitfenster {
  von: Date;
  bis: Date;
}

export interface ReservierungsZeit {
  id: number;
  zeitpunkt: Date;
  status: string;
}

/** Das Blockierfenster einer Reservierung: zwei Stunden ab Reservierungszeit. */
export function zeitfenster(
  zeitpunkt: Date,
  dauerMinuten: number = BLOCKDAUER_MINUTEN,
): Zeitfenster {
  const von = new Date(zeitpunkt);
  const bis = new Date(von.getTime() + dauerMinuten * 60_000);
  return { von, bis };
}

/** Zwei Zeitfenster überlappen sich, wenn sie sich echt schneiden (halboffen [von, bis)). */
export function ueberlappt(a: Zeitfenster, b: Zeitfenster): boolean {
  return a.von < b.bis && b.von < a.bis;
}

/** Stornierte und No-show-Reservierungen blockieren den Tisch nicht mehr (BR1). */
export function blockiert(status: string): boolean {
  return (BLOCKIERENDE_STATUS as string[]).includes(status);
}

/**
 * Findet die erste bestehende Reservierung, die das neue Zeitfenster blockiert.
 * Genau die Berührung am Rand (Ende = Beginn) gilt nicht als Konflikt.
 */
export function findeKonflikt(
  neu: Zeitfenster,
  bestehende: ReservierungsZeit[],
): ReservierungsZeit | null {
  for (const reservierung of bestehende) {
    if (!blockiert(reservierung.status)) continue;
    if (ueberlappt(neu, zeitfenster(reservierung.zeitpunkt))) {
      return reservierung;
    }
  }
  return null;
}

/** Ist der Tisch für den gewünschten Zeitpunkt frei? (Doppelbuchungsschutz, BR1) */
export function istTischFrei(
  zeitpunkt: Date,
  bestehende: ReservierungsZeit[],
): boolean {
  return findeKonflikt(zeitfenster(zeitpunkt), bestehende) === null;
}

/** BR1: Nach 30 Minuten ohne Erscheinen ist ein No-show fällig. */
export function noShowFaellig(zeitpunkt: Date, jetzt: Date): boolean {
  return jetzt.getTime() > zeitpunkt.getTime() + NO_SHOW_MINUTEN * 60_000;
}

/** Die Reservierung, die gerade läuft (innerhalb ihres Zwei-Stunden-Fensters). */
export function aktuelleReservierung<T extends ReservierungsZeit>(
  reservierungen: T[],
  jetzt: Date,
): T | null {
  return (
    reservierungen
      .filter((r) => blockiert(r.status))
      .find((r) => {
        const fenster = zeitfenster(r.zeitpunkt);
        return fenster.von <= jetzt && jetzt < fenster.bis;
      }) ?? null
  );
}

/** Die nächste noch kommende blockierende Reservierung. */
export function naechsteReservierung<T extends ReservierungsZeit>(
  reservierungen: T[],
  jetzt: Date,
): T | null {
  return (
    reservierungen
      .filter((r) => blockiert(r.status) && r.zeitpunkt.getTime() > jetzt.getTime())
      .sort((a, b) => a.zeitpunkt.getTime() - b.zeitpunkt.getTime())[0] ?? null
  );
}
