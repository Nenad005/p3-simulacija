import { notImplemented } from "@/lib/http";

export async function GET(_req: Request) {
  // TODO B3: lista iz baze, opcioni subjectId i search, stabilno sortiranje.
  // Tacan ugovor i negativni slucajevi su u ZADATAK.md.
  return notImplemented("GET /api/decks");
}

export async function POST(_req: Request) {
  // TODO B4: prijava -> JSON/validacija -> provera predmeta -> insert.
  // requireUser, isUuid, readJsonObject i handleError su vec dostupni helperi.
  return notImplemented("POST /api/decks");
}
