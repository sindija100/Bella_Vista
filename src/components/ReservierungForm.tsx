"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { CalendarPlus, Check, Users } from "lucide-react";
import {
  reservierungAnlegen,
  type FormularZustand,
} from "@/app/reservierungen/actions";
import { Button, Field, inputClass } from "@/components/ui";
import {
  findeKonflikt,
  zeitfenster,
  type ReservierungsZeit,
} from "@/lib/reservierung";

export interface FormTisch {
  id: number;
  tischNummer: string;
  platzanzahl: number;
  bereich: string;
  /** Reservierungen des gewählten Tages, ISO-Zeitstempel. */
  reservierungen: { zeitpunkt: string; status: string }[];
}

const initialState: FormularZustand = {};

export function ReservierungForm({
  standortId,
  standortName,
  tag,
  tische,
}: {
  standortId: number;
  standortName: string;
  tag: string;
  tische: FormTisch[];
}) {
  const [state, formAction, pending] = useActionState(
    reservierungAnlegen,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  const [zeit, setZeit] = useState("19:00");
  const [personen, setPersonen] = useState(2);

  useEffect(() => {
    if (state.erfolg) {
      formRef.current?.reset();
    }
  }, [state]);

  const freieTische = useMemo(() => {
    const zeitpunkt = new Date(`${tag}T${zeit || "00:00"}`);
    if (Number.isNaN(zeitpunkt.getTime())) return [];
    const fenster = zeitfenster(zeitpunkt);
    return tische.filter((tisch) => {
      if (tisch.platzanzahl < personen) return false;
      const bestehende: ReservierungsZeit[] = tisch.reservierungen.map((r) => ({
        id: 0,
        zeitpunkt: new Date(r.zeitpunkt),
        status: r.status,
      }));
      return findeKonflikt(fenster, bestehende) === null;
    });
  }, [tag, zeit, personen, tische]);

  const gewaehltFrei = freieTische.length > 0;
  const tischFehler = state.feldFehler?.tischId;

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="standortId" value={standortId} />
      <input type="hidden" name="tag" value={tag} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Uhrzeit" htmlFor="zeit" pflicht fehler={state.feldFehler?.zeit}>
          <input
            id="zeit"
            name="zeit"
            type="time"
            required
            value={zeit}
            onChange={(e) => setZeit(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field
          label="Personen"
          htmlFor="personenanzahl"
          pflicht
          fehler={state.feldFehler?.personenanzahl}
        >
          <input
            id="personenanzahl"
            name="personenanzahl"
            type="number"
            min={1}
            max={20}
            required
            value={personen}
            onChange={(e) => setPersonen(Number(e.target.value))}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Tisch"
        htmlFor="tischId"
        pflicht
        fehler={tischFehler}
        hinweis={
          gewaehltFrei
            ? `${freieTische.length} freie Tische für ${personen} Personen um ${zeit} Uhr`
            : undefined
        }
      >
        {gewaehltFrei ? (
          <select id="tischId" name="tischId" required className={inputClass}>
            {freieTische.map((tisch) => (
              <option key={tisch.id} value={tisch.id}>
                Tisch {tisch.tischNummer} · {tisch.platzanzahl} Plätze ·{" "}
                {tisch.bereich}
              </option>
            ))}
          </select>
        ) : (
          <>
            <select id="tischId" name="tischId" required disabled className={inputClass}>
              <option value="">Kein freier Tisch</option>
            </select>
            <p className="text-xs text-muted">
              Kein Tisch passt zu {personen} Personen um {zeit} Uhr. Andere
              Uhrzeit oder Personenzahl wählen.
            </p>
          </>
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Gastname" htmlFor="gastName" hinweis="Leer lassen für Walk-in">
          <input
            id="gastName"
            name="gastName"
            type="text"
            placeholder="z. B. Meier"
            className={inputClass}
          />
        </Field>
        <Field
          label="Telefon"
          htmlFor="gastTelefon"
          hinweis="Ordnet den Gast dem Profil zu"
        >
          <input
            id="gastTelefon"
            name="gastTelefon"
            type="tel"
            placeholder="z. B. 030 1234567"
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Notiz" htmlFor="notizen">
        <textarea
          id="notizen"
          name="notizen"
          rows={2}
          placeholder="z. B. Fensterplatz, Kinderstuhl"
          className={inputClass}
        />
      </Field>

      {state.fehler ? (
        <p className="rounded-xl border border-red-600/25 bg-red-600/8 px-3 py-2 text-sm font-medium text-red-800">
          {state.fehler}
        </p>
      ) : null}
      {state.erfolg ? (
        <p className="inline-flex items-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-600/8 px-3 py-2 text-sm font-medium text-emerald-800">
          <Check className="h-4 w-4" aria-hidden />
          Reservierung gespeichert.
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Users className="h-3.5 w-3.5" aria-hidden />
          {standortName}
        </p>
        <Button type="submit" disabled={pending || !gewaehltFrei}>
          <CalendarPlus className="h-4 w-4" aria-hidden />
          {pending ? "Speichern…" : "Reservierung anlegen"}
        </Button>
      </div>
    </form>
  );
}
