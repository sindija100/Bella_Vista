// Datums- und Zeit-Helfer für die Oberfläche.
// Die App läuft in Europe/Berlin; Anzeige und Eingabe beziehen sich auf diese Zeitzone.

export const ZEITZONE = "Europe/Berlin";

const zeitFormat = new Intl.DateTimeFormat("de-DE", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: ZEITZONE,
});

const tagKurzFormat = new Intl.DateTimeFormat("de-DE", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  timeZone: ZEITZONE,
});

const tagLangFormat = new Intl.DateTimeFormat("de-DE", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: ZEITZONE,
});

/** "19:30" */
export function formatZeit(date: Date): string {
  return zeitFormat.format(date);
}

/** "Sa., 29. Nov." */
export function formatTagKurz(date: Date): string {
  return tagKurzFormat.format(date);
}

/** "Samstag, 29. November 2026" */
export function formatTagLang(date: Date): string {
  return tagLangFormat.format(date);
}

/** Ein Datum als "YYYY-MM-DD" in Berliner Zeit (für <input type="date">). */
export function zuTagInput(date: Date): string {
  const teile = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: ZEITZONE,
  }).format(date);
  return teile;
}

/** Aus "YYYY-MM-DD" + "HH:MM" einen Zeitpunkt bauen. */
export function ausDatumUndZeit(tag: string, zeit: string): Date {
  return new Date(`${tag}T${zeit}`);
}

/** Berliner Kalendertag eines Zeitpunkts als "YYYY-MM-DD". */
export function berlinerTag(date: Date): string {
  return zuTagInput(date);
}

/** Tagesgrenzen (00:00 bis 24:00 Berliner Zeit) als Zeitpunkte. */
export function tagGrenzen(tag: string): { von: Date; bis: Date } {
  const von = new Date(`${tag}T00:00`);
  const bis = new Date(von.getTime() + 24 * 60 * 60 * 1000);
  return { von, bis };
}

/** "Heute"/"Morgen"/"Sa., 29. Nov." */
export function relativerTag(tag: string, jetzt: Date = new Date()): string {
  const heute = berlinerTag(jetzt);
  const morgen = berlinerTag(new Date(jetzt.getTime() + 24 * 60 * 60 * 1000));
  if (tag === heute) return "Heute";
  if (tag === morgen) return "Morgen";
  return formatTagKurz(new Date(`${tag}T12:00`));
}

/** Ein Tag in der Vergangenheit? */
export function istVergangen(tag: string, jetzt: Date = new Date()): boolean {
  return tag < berlinerTag(jetzt);
}
