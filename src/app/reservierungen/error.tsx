"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui";

export default function Fehler({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600/10 text-red-700">
        <AlertTriangle className="h-6 w-6" aria-hidden />
      </span>
      <p className="font-display text-lg font-semibold">
        Die Übersicht konnte nicht geladen werden
      </p>
      <p className="max-w-sm text-sm text-muted">
        {error.message || "Unbekannter Fehler. Bitte erneut versuchen."}
      </p>
      <Button variante="secondary" onClick={reset}>
        Erneut versuchen
      </Button>
    </div>
  );
}
