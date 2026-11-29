// Kleine, wiederverwendbare UI-Bausteine im warm-editorial Stil (docs/decisions.md).

import type { ComponentProps, ReactNode } from "react";

function cx(...teile: Array<string | false | null | undefined>): string {
  return teile.filter(Boolean).join(" ");
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx(
        "rounded-2xl border border-border bg-surface shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

export function PageHeader({
  eyebrow,
  titel,
  beschreibung,
  aktionen,
}: {
  eyebrow?: ReactNode;
  titel: string;
  beschreibung?: ReactNode;
  aktionen?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3">
        {eyebrow}
        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {titel}
        </h1>
        {beschreibung ? (
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            {beschreibung}
          </p>
        ) : null}
      </div>
      {aktionen ? <div className="flex items-center gap-3">{aktionen}</div> : null}
    </header>
  );
}

export function Badge({
  children,
  farbe = "neutral",
  className,
}: {
  children: ReactNode;
  farbe?: "neutral" | "accent" | "gruen" | "gelb" | "rot" | "grau";
  className?: string;
}) {
  const farben: Record<string, string> = {
    neutral: "border-border bg-background text-foreground",
    accent: "border-accent/30 bg-accent/10 text-accent-strong",
    gruen: "border-emerald-600/25 bg-emerald-600/10 text-emerald-800",
    gelb: "border-amber-500/30 bg-amber-500/12 text-amber-800",
    rot: "border-red-600/25 bg-red-600/10 text-red-800",
    grau: "border-border bg-border/40 text-muted",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        farben[farbe],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Button({
  variante = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variante?: "primary" | "secondary" | "ghost" }) {
  const varianten = {
    primary:
      "bg-accent text-white hover:bg-accent-strong focus-visible:outline-accent",
    secondary:
      "border border-border bg-surface text-foreground hover:bg-background",
    ghost: "text-muted hover:bg-background hover:text-foreground",
  };
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        varianten[variante],
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  htmlFor,
  pflicht,
  fehler,
  hinweis,
  children,
}: {
  label: string;
  htmlFor: string;
  pflicht?: boolean;
  fehler?: string;
  hinweis?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-muted">
        {label}
        {pflicht ? <span className="ml-1 text-accent">*</span> : null}
      </label>
      {children}
      {fehler ? (
        <p className="text-xs font-medium text-red-700">{fehler}</p>
      ) : hinweis ? (
        <p className="text-xs text-muted">{hinweis}</p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/25";

export function EmptyState({
  icon,
  titel,
  text,
}: {
  icon?: ReactNode;
  titel: string;
  text?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-14 text-center">
      {icon ? <div className="text-muted">{icon}</div> : null}
      <p className="font-display text-lg font-semibold">{titel}</p>
      {text ? <p className="max-w-sm text-sm text-muted">{text}</p> : null}
    </div>
  );
}
