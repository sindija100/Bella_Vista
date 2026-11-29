// Leichter Mitarbeiter-/Standort-Kontext über ein Cookie.
// Kein echtes Login (kein Auth-Feature im Backlog), nur genug, um den
// Standortzugriff aus SPEC_v1.md (Chef: beide, Manager: eigener Standort) zu zeigen.

import { cookies } from "next/headers";
import { getMitarbeiter, type MitarbeiterMitStandorten } from "@/lib/daten";

export const MITARBEITER_COOKIE = "bv_mitarbeiter";

export async function getAktuellerMitarbeiter(): Promise<MitarbeiterMitStandorten | null> {
  const cookieStore = await cookies();
  const id = Number(cookieStore.get(MITARBEITER_COOKIE)?.value);
  if (!Number.isFinite(id) || id <= 0) return null;
  const alle = await getMitarbeiter();
  return alle.find((m) => m.id === id) ?? null;
}

/** Standorte, auf die der Mitarbeiter Zugriff hat. Ohne Auswahl: alle (Chef-Sicht). */
export function zugaenglicheStandorte(
  mitarbeiter: MitarbeiterMitStandorten | null,
  alleIds: number[],
): number[] {
  if (!mitarbeiter) return alleIds;
  if (mitarbeiter.rolle === "Chef") return alleIds;
  return mitarbeiter.standortIds;
}
