import { notImplemented } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, _context: Context) {
  // TODO B5: prijava, await params, UUID, brisanje samo tog reda, 404 ako ne postoji.
  return notImplemented("DELETE /api/decks/[id]");
}
