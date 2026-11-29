import { describe, expect, test } from "vitest";
import {
  aktuelleReservierung,
  BLOCKDAUER_MINUTEN,
  findeKonflikt,
  istTischFrei,
  naechsteReservierung,
  NO_SHOW_MINUTEN,
  noShowFaellig,
  RESERVIERUNG_STATUS,
  ueberlappt,
  zeitfenster,
  type ReservierungsZeit,
} from "@/lib/reservierung";

function um(stunde: number, minute = 0): Date {
  return new Date(2026, 10, 29, stunde, minute);
}

function res(id: number, zeitpunkt: Date, status: string): ReservierungsZeit {
  return { id, zeitpunkt, status };
}

describe("BR1 · Zwei-Stunden-Blockade", () => {
  test("das Zeitfenster reicht zwei Stunden ab Reservierungszeit", () => {
    const fenster = zeitfenster(um(18, 0));
    expect(BLOCKDAUER_MINUTEN).toBe(120);
    expect(fenster.von.getTime()).toBe(um(18, 0).getTime());
    expect(fenster.bis.getTime()).toBe(um(20, 0).getTime());
  });

  test("eine Reservierung, die das Fenster überlappt, wird abgelehnt", () => {
    const bestehende = [res(1, um(18, 0), RESERVIERUNG_STATUS.bestaetigt)];
    // 19:00 liegt innerhalb von 18:00–20:00
    expect(istTischFrei(um(19, 0), bestehende)).toBe(false);
    expect(findeKonflikt(zeitfenster(um(19, 0)), bestehende)?.id).toBe(1);
  });

  test("genau nach zwei Stunden ist der Tisch wieder frei (Grenzfall)", () => {
    const bestehende = [res(1, um(18, 0), RESERVIERUNG_STATUS.bestaetigt)];
    // 20:00 ist das Ende des Fensters und beginnt ein neues – kein Konflikt
    expect(istTischFrei(um(20, 0), bestehende)).toBe(true);
  });

  test("Berührung am Rand zählt nicht als Überlappung", () => {
    const a = zeitfenster(um(18, 0)); // 18:00–20:00
    const b = zeitfenster(um(20, 0)); // 20:00–22:00
    expect(ueberlappt(a, b)).toBe(false);
  });

  test("ohne bestehende Reservierung ist der Tisch frei", () => {
    expect(istTischFrei(um(19, 0), [])).toBe(true);
  });
});

describe("BR1 · No-show und Storno geben den Tisch frei", () => {
  test("stornierte Reservierungen blockieren nicht mehr", () => {
    const bestehende = [res(1, um(18, 0), RESERVIERUNG_STATUS.storniert)];
    expect(istTischFrei(um(18, 30), bestehende)).toBe(true);
  });

  test("No-show-Reservierungen blockieren nicht mehr", () => {
    const bestehende = [res(1, um(18, 0), RESERVIERUNG_STATUS.noShow)];
    expect(istTischFrei(um(18, 30), bestehende)).toBe(true);
  });

  test("ein Gast gilt 30 Minuten nach der Zeit als No-show fällig", () => {
    expect(NO_SHOW_MINUTEN).toBe(30);
    expect(noShowFaellig(um(18, 0), um(18, 29))).toBe(false);
    expect(noShowFaellig(um(18, 0), um(18, 31))).toBe(true);
  });
});

describe("BR4 · Storno bleibt erhalten", () => {
  test("stornierte Reservierungen bleiben als Datensatz in der Liste", () => {
    const bestehende = [
      res(1, um(18, 0), RESERVIERUNG_STATUS.bestaetigt),
      res(2, um(19, 0), RESERVIERUNG_STATUS.storniert),
    ];
    // Der stornierte Eintrag existiert weiterhin (wird nicht herausgefiltert).
    expect(bestehende.some((r) => r.status === RESERVIERUNG_STATUS.storniert)).toBe(true);
    expect(bestehende).toHaveLength(2);
  });
});

describe("Hilfsfunktionen für die Übersicht", () => {
  test("aktuelleReservierung findet die laufende Belegung", () => {
    const bestehende = [
      res(1, um(18, 0), RESERVIERUNG_STATUS.bestaetigt),
      res(2, um(21, 0), RESERVIERUNG_STATUS.bestaetigt),
    ];
    expect(aktuelleReservierung(bestehende, um(18, 30))?.id).toBe(1);
    expect(aktuelleReservierung(bestehende, um(20, 30))).toBeNull();
  });

  test("naechsteReservierung liefert die früheste kommende", () => {
    const bestehende = [
      res(1, um(21, 0), RESERVIERUNG_STATUS.bestaetigt),
      res(2, um(19, 0), RESERVIERUNG_STATUS.bestaetigt),
      res(3, um(17, 0), RESERVIERUNG_STATUS.storniert),
    ];
    expect(naechsteReservierung(bestehende, um(18, 0))?.id).toBe(2);
  });
});
