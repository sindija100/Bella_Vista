// Seed für die lokale Entwicklung: zwei Standorte, Tische, Mitarbeiter und
// ein paar Beispiel-Reservierungen, damit die Übersicht nicht leer startet.
// Ausführen mit `npx prisma db seed`.

import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  }),
});

function heuteUm(stunde: number, minute = 0): Date {
  const jetzt = new Date();
  const datum = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate(), stunde, minute);
  return datum;
}

async function main() {
  // Alles zurücksetzen, damit der Seed wiederholbar ist.
  await prisma.reservierung.deleteMany();
  await prisma.tisch.deleteMany();
  await prisma.mitarbeiterStandort.deleteMany();
  await prisma.mitarbeiter.deleteMany();
  await prisma.standort.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.gast.deleteMany();

  const restaurant = await prisma.restaurant.create({
    data: { name: "Bella Vista" },
  });

  const kreuzberg = await prisma.standort.create({
    data: {
      restaurantId: restaurant.id,
      name: "Kreuzberg",
      adresse: "Bergmannstraße 12, 10961 Berlin",
      restaurantschluss: "23:00",
    },
  });

  const spandau = await prisma.standort.create({
    data: {
      restaurantId: restaurant.id,
      name: "Spandau",
      adresse: "Carl-Schurz-Straße 4, 13597 Berlin",
      restaurantschluss: "22:30",
    },
  });

  const tischDaten = [
    { standortId: kreuzberg.id, tischNummer: "K1", platzanzahl: 2, bereich: "innen" },
    { standortId: kreuzberg.id, tischNummer: "K2", platzanzahl: 4, bereich: "innen" },
    { standortId: kreuzberg.id, tischNummer: "K3", platzanzahl: 6, bereich: "innen" },
    { standortId: kreuzberg.id, tischNummer: "K4", platzanzahl: 4, bereich: "außen" },
    { standortId: kreuzberg.id, tischNummer: "K5", platzanzahl: 2, bereich: "außen" },
    { standortId: spandau.id, tischNummer: "S1", platzanzahl: 2, bereich: "innen" },
    { standortId: spandau.id, tischNummer: "S2", platzanzahl: 4, bereich: "innen" },
    { standortId: spandau.id, tischNummer: "S3", platzanzahl: 8, bereich: "innen" },
    { standortId: spandau.id, tischNummer: "S4", platzanzahl: 4, bereich: "außen" },
  ];

  const tische = [];
  for (const daten of tischDaten) {
    tische.push(await prisma.tisch.create({ data: daten }));
  }

  const chef = await prisma.mitarbeiter.create({
    data: {
      name: "Marco Ferretti",
      rolle: "Chef",
      standorte: {
        create: [{ standortId: kreuzberg.id }, { standortId: spandau.id }],
      },
    },
  });

  await prisma.mitarbeiter.create({
    data: {
      name: "Lena Krause",
      rolle: "Standortmanager",
      standorte: { create: [{ standortId: kreuzberg.id }] },
    },
  });

  await prisma.mitarbeiter.create({
    data: {
      name: "Tarek Yilmaz",
      rolle: "Standortmanager",
      standorte: { create: [{ standortId: spandau.id }] },
    },
  });

  const gastMeier = await prisma.gast.create({
    data: {
      name: "Familie Meier",
      telefon: "030 1234567",
      besuchsanzahl: 3,
    },
  });

  const gastFirma = await prisma.gast.create({
    data: {
      typ: "firma",
      name: "Sandra Vogt",
      firmenname: "Vogt & Partner",
      telefon: "030 7654321",
    },
  });

  const k1 = tische[0];
  const k2 = tische[1];
  const k3 = tische[2];
  const k4 = tische[3];
  const s2 = tische[6];

  await prisma.reservierung.createMany({
    data: [
      {
        gastId: gastMeier.id,
        standortId: kreuzberg.id,
        tischId: k2.id,
        zeitpunkt: heuteUm(18, 0),
        personenanzahl: 4,
        status: "bestätigt",
        notizen: "Fensterplatz",
      },
      {
        gastId: gastFirma.id,
        standortId: kreuzberg.id,
        tischId: k3.id,
        zeitpunkt: heuteUm(19, 30),
        personenanzahl: 6,
        status: "gesetzt",
      },
      {
        standortId: kreuzberg.id,
        tischId: k1.id,
        zeitpunkt: heuteUm(20, 0),
        personenanzahl: 2,
        status: "bestätigt",
      },
      {
        standortId: kreuzberg.id,
        tischId: k4.id,
        zeitpunkt: heuteUm(21, 0),
        personenanzahl: 3,
        status: "storniert",
        notizen: "Gast musste absagen – Datensatz bleibt erhalten (BR4)",
      },
      {
        gastId: gastMeier.id,
        standortId: spandau.id,
        tischId: s2.id,
        zeitpunkt: heuteUm(19, 0),
        personenanzahl: 4,
        status: "bestätigt",
      },
    ],
  });

  console.log(
    `Seed fertig: ${tische.length} Tische, 3 Mitarbeiter (Chef-ID ${chef.id}), 5 Reservierungen.`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (fehler) => {
    console.error(fehler);
    await prisma.$disconnect();
    process.exit(1);
  });
