# Architektur · Bella Vista

Diese Datei hält die technischen Entscheidungen zum Projekt-Setup fest. Fachliche Grundlage ist `SPEC_v1.md`, die Feature-Reihenfolge steht in `docs/backlog.md`.

## Gewählter Stack

| Bereich | Wahl | Version |
|---|---|---|
| Framework | Next.js (App Router, TypeScript, `src/`-Struktur) | 16.4.6 |
| UI-Bibliothek | React | 19.3.0 |
| Styling | Tailwind CSS 4 (über `@tailwindcss/turbopack`) | 4.3.3 |
| Sprache | TypeScript | 5.9.x |
| Datenbank | SQLite (lokale Datei, kein Server) | — |
| ORM | Prisma 7 mit `prisma-client`-Generator | 7.10.1 |
| SQLite-Treiber | `@prisma/adapter-better-sqlite3` | 7.10.1 |
| Linting | ESLint 9 mit `eslint-config-next` | — |
| Tests | Vitest 3 + `vite-tsconfig-paths` | — |
| Dev-Server | `npm run dev` auf http://localhost:3000 | — |

## Warum diese Wahl

- **Next.js App Router + TypeScript**: ein Gerüst für Oberfläche und Serverlogik (Server Components, Server Actions) ohne getrennten API-Server; TypeScript schützt das Datenmodell an den Rändern.
- **`src/`-Struktur**: trennt Anwendungscode sauber von Konfigurationsdateien im Root.
- **Tailwind CSS 4**: schnelles, konsistentes Styling; die eigentliche Design-Richtung (Farben, Schriften) wird erst beim ersten Feature in `docs/decisions.md` festgelegt.
- **Prisma 7 + SQLite**: keine Datenbank zum Betreiben, die App läuft lokal aus einer Datei. Prisma 7 nutzt den ESM-Generator `prisma-client` mit eigenem Output und einen Treiber-Adapter statt eines eingebauten Treibers.
- **`@prisma/adapter-better-sqlite3`**: Pflicht in Prisma 7, um den Prisma-Client mit der lokalen SQLite-Datei zu verbinden.

## Ordnerstruktur

```
.
├── prisma/
│   ├── schema.prisma        # Datasource (SQLite) + Modelle (seit F-001)
│   └── seed.ts              # Beispieldaten für die lokale Entwicklung
├── prisma7.config.ts        # Prisma-7-Konfiguration, liest DATABASE_URL via dotenv
├── public/                  # statische Assets
├── src/
│   ├── app/                 # App Router: layout.tsx, page.tsx, globals.css
│   │   └── reservierungen/  # F-001: Übersicht, Anlegen, Storno (Actions)
│   ├── components/          # UI-Bausteine (Karten, Badges, Formular, Navigation)
│   ├── generated/prisma/    # von Prisma generierter Client (nicht bearbeiten, ignoriert)
│   └── lib/
│       ├── prisma.ts        # Prisma-Singleton mit SQLite-Adapter
│       ├── daten.ts         # Abfragen + Reservierung anlegen (BR1-Prüfung)
│       ├── reservierung.ts  # reine Regeln (BR1, BR4) – testbar ohne DB
│       ├── reservierung.test.ts  # Vitest-Tests für BR1 und BR4
│       ├── datum.ts         # Datums-/Zeit-Helfer (Europe/Berlin)
│       └── kontext.ts       # Mitarbeiter-/Standort-Kontext über Cookie
├── docs/                    # backlog.md, architecture.md, decisions.md
├── AGENTS.md                # Briefing + automatisch ergänzter Next.js-Agent-Block
├── SPEC_v1.md               # fachliche Grundlage (unverändert)
└── .env                     # DATABASE_URL="file:./dev.db" (nicht committen)
```

## Datenfluss

```
Browser ──▶ Next.js (Server Components / Server Actions) ──▶ src/lib/prisma.ts ──▶ Prisma-Client + better-sqlite3-Adapter ──▶ dev.db (Repo-Root)
```

Der Prisma-Client wird einmalig in `src/lib/prisma.ts` erzeugt (mit `globalThis`-Cache im Dev-Modus, um mehrfache Verbindungen bei Hot Reload zu vermeiden) und überall aus diesem Modul importiert.

## Skripte

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver auf http://localhost:3000 |
| `npm run build` | Produktions-Build |
| `npm run start` | Produktions-Build starten |
| `npm run lint` | ESLint |
| `npm run test` | Vitest (Unit-Tests der Business Rules) |
| `npx prisma migrate dev` | Schema-Änderungen als Migration anwenden (Pflicht laut AGENTS.md) |
| `npx prisma generate` | Prisma-Client neu erzeugen |
| `npx prisma db seed` | Beispieldaten einspielen (`prisma/seed.ts`) |

## Entscheidungen und offene Punkte

- **Setup ohne eigenes Feature**: Dieses Setup ist bewusst kein Backlog-Feature (siehe `docs/backlog.md`); es ist die Grundlage für F-001.
- **Datenmodell (F-001)**: `prisma/schema.prisma` enthält `Restaurant`, `Standort`, `Tisch`, `Gast`, `Reservierung`, `Mitarbeiter` und `MitarbeiterStandort`. `Bestellung`, `Gericht` und `Bestellposition` folgen mit F-003/F-006.
- **Design (F-001)**: Warm-editoriale Richtung in `docs/decisions.md`; Grundfläche `#f7f3ec`, Akzent Terrakotta, Fraunces + DM Sans.
- **`importFileExtension = "ts"`**: Der generierte Prisma-Client nutzt damit Import-Endungen, sodass der Seed mit reinem `node prisma/seed.ts` läuft.
- **`.env` nicht im Repo**: `DATABASE_URL` bleibt lokal; `.env`, `.next`, `node_modules` und die SQLite-Datei `dev.db` (Repo-Root) sind in `.gitignore` ausgeschlossen.
- **Next.js-Agent-Block**: `next dev` ergänzt automatisch einen `<!-- BEGIN:nextjs-agent-rules -->`-Block in `AGENTS.md`. Das ist erwartetes Verhalten und wird mitcommittet.
