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
