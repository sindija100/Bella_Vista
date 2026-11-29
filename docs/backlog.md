# Backlog · Bella Vista

Abgeleitet aus `SPEC_v1.md` nach den Regeln in `AGENTS.md`. Ein Feature ist ein Ablauf, den eine Person von Anfang bis Ende durchspielen kann; Datenmodell, Oberfläche, Regeln und Tests gehören jeweils dazu.

Umfang: **9 Features**, davon **5 in Phase 1**. Damit liegt der Backlog innerhalb der 8–15-Grenze aus `AGENTS.md`.

| ID | Name | Phase | Status | BR / Entitäten |
|---|---|---|---|---|
| F-001 | Tisch- und Reservierungsübersicht öffnen und Reservierung anlegen | 1 | fertig | BR1, BR4 · Reservierung, Tisch, Gast, Standort, Mitarbeiter |
| F-002 | Reservierung stornieren oder als No-show schließen und Tisch freigeben | 1 | offen | BR1, BR4 · Reservierung, Tisch |
| F-003 | Restaurantbestellung aufnehmen und an die Küche weitergeben | 1 | offen | BR5 · Bestellung, Bestellposition, Gericht, Reservierung |
| F-004 | Gast per Telefonnummer zuordnen und Besuche zählen | 1 | offen | BR2, W2 · Gast, Bestellung, Reservierung |
| F-005 | Bella-Card-Rabatt auf eine Restaurantbestellung anwenden | 1 | offen | BR3 · Bestellung, Gast |
| F-006 | Speisekarte je Standort pflegen und Verfügbarkeit steuern | 2 | offen | BR5 · Gericht, Standort, Bestellposition |
| F-007 | Catering-Anfrage aufnehmen und Angebot erstellen | 2 | offen | N1 · Bestellung, Gast, Standort |
| F-008 | Catering-Auftrag bestätigen, Lieferung und Rechnungsstatus verfolgen | 2 | offen | N1 · Bestellung, Gast |
| F-009 | Firmenkontakt mit dem Gastprofil verknüpfen | 2 | offen | N1 · Gast, Bestellung |

## Anmerkungen

- **F-001** deckt die Priorität „standortübergreifende Echtzeit-Übersicht und Doppelbuchungen verhindern“ ab; Mitarbeiter und Standortzugriff entstehen hier, weil die Übersicht je Standort geschützt sein muss. Es gibt bewusst **kein** eigenes Feature für Rollen und Rechte.
- **F-003** umfasst die Bestellstatus offen, serviert, bezahlt und storniert; die Zahlung selbst läuft über das bestehende Kassengerät.
- **F-006** berücksichtigt, dass Grillgerichte in Spandau nicht verfügbar sind und ausverkaufte Gerichte deaktiviert statt gelöscht werden.
- **F-007/F-008** setzen N1 um: Anfrage, Angebot, bestätigter Auftrag, Lieferung und Rechnungsstatus (offen/bezahlt) pro Auftrag.

## Nicht im Backlog

- **Datenmodell, einzelne Entitäten/Felder, Rollen und Rechte, Layout, Design und Projekt-Setup** bekommen kein eigenes Feature; sie entstehen im jeweils ersten Feature, das sie braucht.
- **Rezensionen** (Google/TripAdvisor), **Allergene**, **Bilder** und **Online-Vorauszahlung** sind laut `SPEC_v1.md` nicht Teil der App bzw. für später vorgemerkt.
