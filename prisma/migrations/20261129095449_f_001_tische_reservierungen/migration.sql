-- CreateTable
CREATE TABLE "Restaurant" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Standort" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "restaurantId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "adresse" TEXT NOT NULL,
    "restaurantschluss" TEXT NOT NULL,
    CONSTRAINT "Standort_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Tisch" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "standortId" INTEGER NOT NULL,
    "tischNummer" TEXT NOT NULL,
    "platzanzahl" INTEGER NOT NULL,
    "bereich" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'aktiv',
    CONSTRAINT "Tisch_standortId_fkey" FOREIGN KEY ("standortId") REFERENCES "Standort" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Gast" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "typ" TEXT NOT NULL DEFAULT 'privat',
    "name" TEXT NOT NULL,
    "firmenname" TEXT,
    "telefon" TEXT,
    "email" TEXT,
    "besuchsanzahl" INTEGER NOT NULL DEFAULT 0,
    "bellaCardAktiv" BOOLEAN NOT NULL DEFAULT false,
    "notizen" TEXT
);

-- CreateTable
CREATE TABLE "Reservierung" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "gastId" INTEGER,
    "standortId" INTEGER NOT NULL,
    "tischId" INTEGER NOT NULL,
    "zeitpunkt" DATETIME NOT NULL,
    "personenanzahl" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'bestätigt',
    "notizen" TEXT,
    "erstelltAm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Reservierung_gastId_fkey" FOREIGN KEY ("gastId") REFERENCES "Gast" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Reservierung_standortId_fkey" FOREIGN KEY ("standortId") REFERENCES "Standort" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Reservierung_tischId_fkey" FOREIGN KEY ("tischId") REFERENCES "Tisch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Mitarbeiter" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "rolle" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "MitarbeiterStandort" (
    "mitarbeiterId" INTEGER NOT NULL,
    "standortId" INTEGER NOT NULL,

    PRIMARY KEY ("mitarbeiterId", "standortId"),
    CONSTRAINT "MitarbeiterStandort_mitarbeiterId_fkey" FOREIGN KEY ("mitarbeiterId") REFERENCES "Mitarbeiter" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "MitarbeiterStandort_standortId_fkey" FOREIGN KEY ("standortId") REFERENCES "Standort" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Standort_restaurantId_name_key" ON "Standort"("restaurantId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Tisch_standortId_tischNummer_key" ON "Tisch"("standortId", "tischNummer");

-- CreateIndex
CREATE UNIQUE INDEX "Gast_telefon_key" ON "Gast"("telefon");

-- CreateIndex
CREATE INDEX "Reservierung_tischId_zeitpunkt_idx" ON "Reservierung"("tischId", "zeitpunkt");

-- CreateIndex
CREATE INDEX "Reservierung_standortId_zeitpunkt_idx" ON "Reservierung"("standortId", "zeitpunkt");
