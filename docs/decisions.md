# Entscheidungen · Bella Vista

Chronologisches Protokoll technischer und gestalterischer Entscheidungen.

## 2026-11-29 · Design-Richtung

**Was:** Ruhige, warme und editorial anmutende Richtung, festgelegt beim Aufsetzen der ersten sichtbaren Seite.

- **Grundfläche:** warmes Off-White `#f7f3ec`, Karten/Flächen in `#fffdf9` statt reinem Weiß.
- **Text:** dunkles Warmbraun `#2a241d`, gedämpfte Labels in `#7d7364`.
- **Akzent:** Terrakotta `#b4562f` (Hover `#9a4523`) für Hauptaktionen und aktiven Zustand, sonst sparsam.
- **Rahmen:** dezentes Beige `#e7ddcd` statt Grau.
- **Schrift:** Fraunces (Display/Überschriften) über `--font-fraunces`, DM Sans (Fließtext/UI) über `--font-geist-sans`; Zahlen mit `tabular-nums`.
- **Form:** großzügige Abstände, einheitliche Radien (`rounded-2xl`) und flache Schatten (`shadow-sm`).
- **Icons:** `lucide-react`, keine Emojis.

**Warum:** AGENTS.md verlangt eine getönte Grundfläche, eine kräftige Akzentfarbe, eine Schrift mit Charakter und eine klare Hierarchie. Terrakotta statt Standard-Indigo passt zum Restaurantkontext und hält den Akzent bewusst sparsam.

**Gültig ab:** Startseite (`src/app/page.tsx`); gilt für alle folgenden Oberflächen.

**Offen:** Dark Mode ist bewusst nicht umgesetzt; die warme helle Palette ist die einzige Richtung.

## 2026-11-29 · F-001 · Datenmodell und Übersicht

**Was:** Erstes Feature umgesetzt – Tisch- und Reservierungsübersicht mit Anlegen einer Reservierung.

- **Datenmodell (erste Migration):** `Restaurant`, `Standort`, `Tisch`, `Gast`, `Reservierung`, `Mitarbeiter` + `MitarbeiterStandort`. Bewusst nur die Entitäten, die F-001 braucht; `Bestellung`, `Gericht`, `Bestellposition` folgen mit F-003/F-006.
- **Enums als Strings** (`bereich`, `status`, `typ`, `rolle`), weil SQLite in Prisma keine nativen Enums kennt; die gültigen Werte stehen als Kommentar am Feld.
- **BR1 zentral und testbar:** Die Zwei-Stunden-Blockade liegt in `src/lib/reservierung.ts` als reine Funktionen (`zeitfenster`, `findeKonflikt`, `istTischFrei`), damit sie ohne Datenbank getestet werden kann.
- **Doppelbuchungsschutz zweifach:** Im Formular werden nur freie Tische angeboten; die Server Action prüft BR1 zusätzlich serverseitig, bevor gespeichert wird.
- **BR4:** Stornierte Reservierungen werden nur im Status geändert, nie gelöscht, und bleiben in der Tagesübersicht sichtbar.
- **Prisma-Client mit `importFileExtension = "ts"`**, damit der Seed mit reinem `node` läuft (der generierte Client nutzt sonst bundler-artige Imports ohne Endung).
- **`connection()`** vor zeitabhängigem Rendern (Heute/Tag), weil `better-sqlite3` synchron ist und sonst in den Prerender eingebacken würde.
- **Mitarbeiter-Kontext per Cookie** statt Login: kein Auth-Feature im Backlog, nur genug für die Standort-Sicht (Chef: beide, Standortmanager: eigener Standort).

**Warum:** Die Übersicht ist Priorität 1 aus `SPEC_v1.md` (standortübergreifende Echtzeit-Sicht, Doppelbuchungen vermeiden). Die Regeln aus der SPEC gehören testbar in eine eigene Schicht, nicht in die Oberfläche.

**Tests:** `npm run test` (Vitest) – 11 Tests für BR1 (Zwei-Stunden-Fenster, Grenzfälle, No-show nach 30 Min., Storno/No-show geben frei) und BR4 (Storno bleibt erhalten).
