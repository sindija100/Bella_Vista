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
│   └── schema.prisma        # Datasource (SQLite) + Modelle (kommen mit F-001)
├── prisma7.config.ts        # Prisma-7-Konfiguration, liest DATABASE_URL via dotenv
├── public/                  # statische Assets
├── src/
│   ├── app/                 # App Router: layout.tsx, page.tsx, globals.css
│   ├── generated/prisma/    # von Prisma generierter Client (nicht bearbeiten, ignoriert)
│   └── lib/prisma.ts        # Prisma-Singleton mit SQLite-Adapter
├── docs/                    # backlog.md, architecture.md, später decisions.md
├── AGENTS.md                # Briefing + automatisch ergänzter Next.js-Agent-Block
├── SPEC_v1.md               # fachliche Grundlage (unverändert)
└── .env                     # DATABASE_URL="file:./dev.db" (nicht committen)
```

## Datenfluss

```
Browser ──▶ Next.js (Server Components / Server Actions) ──▶ src/lib/prisma.ts ──▶ Prisma-Client + better-sqlite3-Adapter ──▶ prisma/dev.db
```

Der Prisma-Client wird einmalig in `src/lib/prisma.ts` erzeugt (mit `globalThis`-Cache im Dev-Modus, um mehrfache Verbindungen bei Hot Reload zu vermeiden) und überall aus diesem Modul importiert.

## Skripte

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver auf http://localhost:3000 |
| `npm run build` | Produktions-Build |
| `npm run start` | Produktions-Build starten |
| `npm run lint` | ESLint |
| `npx prisma migrate dev` | Schema-Änderungen als Migration anwenden (Pflicht laut AGENTS.md) |
| `npx prisma generate` | Prisma-Client neu erzeugen |

## Entscheidungen und offene Punkte

- **Setup ohne eigenes Feature**: Dieses Setup ist bewusst kein Backlog-Feature (siehe `docs/backlog.md`); es ist die Grundlage für F-001.
- **Datenmodell folgt**: `prisma/schema.prisma` enthält noch keine Modelle. Die Entitäten aus `SPEC_v1.md` entstehen mit F-001 als erste Migration.
- **Design folgt**: Eine Design-Richtung (getönte Grundfläche, Akzentfarbe, Schriften) wird beim ersten Feature festgelegt und in `docs/decisions.md` dokumentiert. Aktuell steht nur das neutrale Scaffold-Theme.
- **`.env` nicht im Repo**: `DATABASE_URL` bleibt lokal; `.env`, `.next`, `node_modules` und `prisma/*.db` sind in `.gitignore` ausgeschlossen.
- **Next.js-Agent-Block**: `next dev` ergänzt automatisch einen `<!-- BEGIN:nextjs-agent-rules -->`-Block in `AGENTS.md`. Das ist erwartetes Verhalten und wird mitcommittet.
