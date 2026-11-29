// Datenzugriff für die Tisch- und Reservierungsübersicht (F-001).
// Alles läuft über das Prisma-Singleton aus src/lib/prisma.ts.

import { prisma } from "@/lib/prisma";
import {
  findeKonflikt,
  RESERVIERUNG_STATUS,
  zeitfenster,
  type ReservierungsZeit,
} from "@/lib/reservierung";

export interface StandortUebersicht {
  id: number;
  name: string;
  adresse: string;
  restaurantschluss: string;
}

export interface ReservierungDetail {
  id: number;
  zeitpunkt: Date;
  personenanzahl: number;
  status: string;
  notizen: string | null;
  gastName: string | null;
  gastTelefon: string | null;
}

export interface TischMitReservierungen {
  id: number;
  tischNummer: string;
  platzanzahl: number;
  bereich: string;
  status: string;
  reservierungen: ReservierungDetail[];
}

export async function getStandorte(): Promise<StandortUebersicht[]> {
  return prisma.standort.findMany({
    select: {
      id: true,
      name: true,
      adresse: true,
      restaurantschluss: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getStandort(id: number): Promise<StandortUebersicht | null> {
  return prisma.standort.findUnique({
    where: { id },
    select: { id: true, name: true, adresse: true, restaurantschluss: true },
  });
}

/** Tische eines Standorts inklusive aller Reservierungen des Tages. */
export async function getTischeMitReservierungen(
  standortId: number,
  tag: { von: Date; bis: Date },
): Promise<TischMitReservierungen[]> {
  const tische = await prisma.tisch.findMany({
    where: { standortId, status: "aktiv" },
    orderBy: [{ bereich: "asc" }, { tischNummer: "asc" }],
    include: {
      reservierungen: {
        where: { zeitpunkt: { gte: tag.von, lt: tag.bis } },
        orderBy: { zeitpunkt: "asc" },
        include: { gast: { select: { name: true, telefon: true } } },
      },
    },
  });

  return tische.map((tisch) => ({
    id: tisch.id,
    tischNummer: tisch.tischNummer,
    platzanzahl: tisch.platzanzahl,
    bereich: tisch.bereich,
    status: tisch.status,
    reservierungen: tisch.reservierungen.map((r) => ({
      id: r.id,
      zeitpunkt: r.zeitpunkt,
      personenanzahl: r.personenanzahl,
      status: r.status,
      notizen: r.notizen,
      gastName: r.gast?.name ?? null,
      gastTelefon: r.gast?.telefon ?? null,
    })),
  }));
}

export interface FreierTisch {
  id: number;
  tischNummer: string;
  platzanzahl: number;
  bereich: string;
}

/**
 * Aktive Tische eines Standorts, die zum Zeitpunkt frei sind und genug Plätze
 * bieten. Genau das verhindert Doppelbuchungen in der Oberfläche (BR1).
 */
export async function getFreieTische(
  standortId: number,
  zeitpunkt: Date,
  personenanzahl: number,
): Promise<FreierTisch[]> {
  const fenster = zeitfenster(zeitpunkt);
  const tische = await prisma.tisch.findMany({
    where: {
      standortId,
      status: "aktiv",
      platzanzahl: { gte: personenanzahl },
    },
    orderBy: [{ bereich: "asc" }, { tischNummer: "asc" }],
    include: {
      reservierungen: {
        where: {
          status: { in: [RESERVIERUNG_STATUS.bestaetigt, RESERVIERUNG_STATUS.gesetzt] },
          zeitpunkt: { lt: fenster.bis },
        },
        select: { id: true, zeitpunkt: true, status: true },
      },
    },
  });

  return tische
    .filter((tisch) => {
      const bestehende: ReservierungsZeit[] = tisch.reservierungen.map((r) => ({
        id: r.id,
        zeitpunkt: r.zeitpunkt,
        status: r.status,
      }));
      return findeKonflikt(fenster, bestehende) === null;
    })
    .map((tisch) => ({
      id: tisch.id,
      tischNummer: tisch.tischNummer,
      platzanzahl: tisch.platzanzahl,
      bereich: tisch.bereich,
    }));
}

export async function getGastByTelefon(telefon: string) {
  const normalisiert = telefon.trim();
  if (!normalisiert) return null;
  return prisma.gast.findUnique({ where: { telefon: normalisiert } });
}

export interface ReservierungEingabe {
  standortId: number;
  tischId: number;
  zeitpunkt: Date;
  personenanzahl: number;
  notizen: string | null;
  gast: {
    name: string;
    telefon: string | null;
    typ: string;
    firmenname: string | null;
  } | null;
}

export type AnlegeErgebnis =
  | { ok: true; reservierungId: number }
  | { ok: false; fehler: string };

/**
 * Legt eine Reservierung an und prüft dabei BR1: Der Tisch darf im
 * Zwei-Stunden-Fenster nicht bereits blockiert sein.
 */
export async function erstelleReservierung(
  eingabe: ReservierungEingabe,
): Promise<AnlegeErgebnis> {
  const tisch = await prisma.tisch.findUnique({
    where: { id: eingabe.tischId },
    include: {
      reservierungen: {
        where: {
          status: { in: [RESERVIERUNG_STATUS.bestaetigt, RESERVIERUNG_STATUS.gesetzt] },
        },
        select: { id: true, zeitpunkt: true, status: true },
      },
    },
  });

  if (!tisch || tisch.standortId !== eingabe.standortId) {
    return { ok: false, fehler: "Dieser Tisch gehört nicht zum gewählten Standort." };
  }
  if (tisch.platzanzahl < eingabe.personenanzahl) {
    return {
      ok: false,
      fehler: `Tisch ${tisch.tischNummer} hat nur ${tisch.platzanzahl} Plätze.`,
    };
  }

  const bestehende: ReservierungsZeit[] = tisch.reservierungen.map((r) => ({
    id: r.id,
    zeitpunkt: r.zeitpunkt,
    status: r.status,
  }));
  const konflikt = findeKonflikt(zeitfenster(eingabe.zeitpunkt), bestehende);
  if (konflikt) {
    return {
      ok: false,
      fehler: `Tisch ${tisch.tischNummer} ist zu dieser Zeit belegt (Doppelbuchung vermieden).`,
    };
  }

  const reservierung = await prisma.$transaction(async (tx) => {
    let gastId: number | null = null;

    if (eingabe.gast && (eingabe.gast.name.trim() || eingabe.gast.telefon)) {
      const telefon = eingabe.gast.telefon?.trim() || null;
      if (telefon) {
        const vorhanden = await tx.gast.findUnique({ where: { telefon } });
        if (vorhanden) {
          gastId = vorhanden.id;
        } else {
          const neu = await tx.gast.create({
            data: {
              name: eingabe.gast.name.trim(),
              telefon,
              typ: eingabe.gast.typ,
              firmenname: eingabe.gast.firmenname?.trim() || null,
            },
          });
          gastId = neu.id;
        }
      } else {
        const neu = await tx.gast.create({
          data: {
            name: eingabe.gast.name.trim() || "Anonymer Gast",
            typ: eingabe.gast.typ,
            firmenname: eingabe.gast.firmenname?.trim() || null,
          },
        });
        gastId = neu.id;
      }
    }

    return tx.reservierung.create({
      data: {
        standortId: eingabe.standortId,
        tischId: eingabe.tischId,
        zeitpunkt: eingabe.zeitpunkt,
        personenanzahl: eingabe.personenanzahl,
        notizen: eingabe.notizen?.trim() || null,
        gastId,
      },
    });
  });

  return { ok: true, reservierungId: reservierung.id };
}

export interface MitarbeiterMitStandorten {
  id: number;
  name: string;
  rolle: string;
  standortIds: number[];
}

export async function getMitarbeiter(): Promise<MitarbeiterMitStandorten[]> {
  const mitarbeiter = await prisma.mitarbeiter.findMany({
    orderBy: { name: "asc" },
    include: { standorte: { select: { standortId: true } } },
  });
  return mitarbeiter.map((m) => ({
    id: m.id,
    name: m.name,
    rolle: m.rolle,
    standortIds: m.standorte.map((s) => s.standortId),
  }));
}
