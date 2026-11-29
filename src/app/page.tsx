import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ChefHat,
  MapPin,
  Users,
} from "lucide-react";
import { Badge, Card } from "@/components/ui";

const standorte = [
  {
    name: "Kreuzberg",
    adresse: "Bergmannstraße 12, 10961 Berlin",
    hinweis: "Ab 17:00 Uhr geöffnet",
  },
  {
    name: "Spandau",
    adresse: "Carl-Schurz-Straße 4, 13597 Berlin",
    hinweis: "Ab 17:30 Uhr geöffnet",
  },
];

const bereiche = [
  {
    icon: CalendarClock,
    titel: "Tische & Reservierungen",
    text: "Beide Standorte auf einen Blick – freie Tische sehen und Doppelbuchungen vermeiden.",
    href: "/reservierungen",
    status: "Verfügbar",
  },
  {
    icon: ChefHat,
    titel: "Bestellungen",
    text: "Restaurantbestellungen erfassen und klar an die Küche weitergeben.",
    status: "Geplant",
  },
  {
    icon: Users,
    titel: "Gäste & Bella-Card",
    text: "Gastprofile per Telefonnummer wiederfinden, Besuche zählen, Rabatt automatisch anwenden.",
    status: "Geplant",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-24">
      <header className="flex flex-col gap-6">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium tracking-wide text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Restaurantverwaltung
        </span>
        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Bella Vista
          <span className="mt-2 block text-lg font-normal text-muted sm:text-xl">
            Tische, Reservierungen und Bestellungen für Kreuzberg und Spandau –
            an einem Ort.
          </span>
        </h1>
      </header>

      <section className="mt-12 grid gap-4 sm:grid-cols-2">
        {standorte.map((standort) => (
          <Card key={standort.name} className="p-6">
            <div className="flex items-center gap-2 text-muted">
              <MapPin className="h-4 w-4" aria-hidden />
              <span className="text-xs font-medium uppercase tracking-wider">
                Standort
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold">
              {standort.name}
            </h2>
            <p className="mt-1 text-sm text-muted">{standort.adresse}</p>
            <p className="mt-4 tabular-nums text-sm font-medium text-foreground">
              {standort.hinweis}
            </p>
          </Card>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="text-sm font-medium uppercase tracking-wider text-muted">
          Was die App abdeckt
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {bereiche.map(({ icon: Icon, titel, text, href, status }) => {
            const karte = (
              <Card className="flex h-full flex-col p-6 transition-colors hover:border-accent/40">
                <div className="flex items-start justify-between gap-3">
                  <Icon className="h-5 w-5 text-accent" aria-hidden />
                  <Badge farbe={href ? "accent" : "grau"}>{status}</Badge>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">
                  {titel}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {text}
                </p>
                {href ? (
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                    Öffnen
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </span>
                ) : null}
              </Card>
            );
            return href ? (
              <Link key={titel} href={href} className="block">
                {karte}
              </Link>
            ) : (
              <div key={titel}>{karte}</div>
            );
          })}
        </div>
      </section>

      <footer className="mt-16 border-t border-border pt-6 text-xs text-muted">
        Bella Vista · Internes Werkzeug für das Restaurantteam
      </footer>
    </main>
  );
}
