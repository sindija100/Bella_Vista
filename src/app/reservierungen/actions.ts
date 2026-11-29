"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { erstelleReservierung } from "@/lib/daten";
import { MITARBEITER_COOKIE } from "@/lib/kontext";
import { ausDatumUndZeit } from "@/lib/datum";
import { RESERVIERUNG_STATUS } from "@/lib/reservierung";

export interface FormularZustand {
  fehler?: string;
  feldFehler?: Record<string, string>;
  erfolg?: boolean;
}

function text(formData: FormData, name: string): string {
  const wert = formData.get(name);
  return typeof wert === "string" ? wert.trim() : "";
}

export async function reservierungAnlegen(
  _vorher: FormularZustand,
  formData: FormData,
): Promise<FormularZustand> {
  const standortId = Number(text(formData, "standortId"));
  const tischId = Number(text(formData, "tischId"));
  const tag = text(formData, "tag");
  const zeit = text(formData, "zeit");
  const personenanzahl = Number(text(formData, "personenanzahl"));
  const gastName = text(formData, "gastName");
  const gastTelefon = text(formData, "gastTelefon");
  const notizen = text(formData, "notizen");

  const feldFehler: Record<string, string> = {};
  if (!Number.isFinite(standortId) || standortId <= 0) {
    feldFehler.standortId = "Bitte einen Standort wählen.";
  }
  if (!Number.isFinite(tischId) || tischId <= 0) {
    feldFehler.tischId = "Bitte einen Tisch wählen.";
  }
  if (!tag) feldFehler.tag = "Bitte ein Datum wählen.";
  if (!/^\d{2}:\d{2}$/.test(zeit)) feldFehler.zeit = "Bitte eine Uhrzeit wählen.";
  if (!Number.isFinite(personenanzahl) || personenanzahl < 1) {
    feldFehler.personenanzahl = "Bitte die Personenzahl angeben.";
  }
  if (Object.keys(feldFehler).length > 0) {
    return { feldFehler };
  }

  const zeitpunkt = ausDatumUndZeit(tag, zeit);
  if (Number.isNaN(zeitpunkt.getTime())) {
    return { feldFehler: { zeit: "Datum oder Uhrzeit ist ungültig." } };
  }

  const ergebnis = await erstelleReservierung({
    standortId,
    tischId,
    zeitpunkt,
    personenanzahl,
    notizen,
    gast: gastName || gastTelefon
      ? { name: gastName, telefon: gastTelefon || null, typ: "privat", firmenname: null }
      : null,
  });

  if (!ergebnis.ok) {
    return { fehler: ergebnis.fehler };
  }

  revalidatePath("/reservierungen");
  return { erfolg: true };
}

export async function storniereReservierung(formData: FormData): Promise<void> {
  const id = Number(formData.get("reservierungId"));
  if (!Number.isFinite(id) || id <= 0) return;

  const { prisma } = await import("@/lib/prisma");
  // BR4: Storno bleibt als Datensatz erhalten, es wird nie gelöscht.
  await prisma.reservierung.update({
    where: { id },
    data: { status: RESERVIERUNG_STATUS.storniert },
  });
  revalidatePath("/reservierungen");
}

export async function mitarbeiterWechseln(formData: FormData): Promise<void> {
  const id = text(formData, "mitarbeiterId");
  const cookieStore = await cookies();
  if (id) {
    cookieStore.set(MITARBEITER_COOKIE, id, { path: "/", maxAge: 60 * 60 * 24 * 30 });
  } else {
    cookieStore.delete(MITARBEITER_COOKIE);
  }
  revalidatePath("/reservierungen");
}
