# P3 — stripped-down starter za samostalnu simulaciju

**Ovo nije poznat testni starter niti zvaničan zadatak.** Ovo je moja procena realistične vežbe na osnovu tvog `iteh26` i objavljenog P3 obima.

Zadržan je obrazac sa časova: **Next.js 15 + PostgreSQL 17 + Drizzle + JWT cookie**. Izbačeni su registracija, slike, ikonice, Tailwind, dodatne komponente i sve što nije bitno za ovu vežbu.

**Prvo pročitaj [ZADATAK.md](ZADATAK.md).** On je specifikacija za 60 minuta i 25 vežbovnih poena. Ovde nema gotovog rešenja.

## Šta već radi

- Početni ekran i raspored komponenti.
- Demo lista za pregled UI-ja bez baze.
- Login forma, login API i `/api/auth/me`.
- AuthProvider i Navbar.
- Konekcija sa bazom i Drizzle konfiguracija.
- Tabele korisnika i predmeta.
- Seed korisnika i predmeta.
- `GET /api/subjects`.
- JSON/error/UUID/auth helperi.

Login i API predmeta zahtevaju ispravno povezanu i migriranu bazu. Demo lista nije dokaz da baza radi.

## Šta je namerno nedovršeno

- Dockerfile i Compose.
- Veza špila sa predmetom u šemi.
- Seed špilova.
- GET/POST špilova i DELETE jednog špila.
- Server-side logout.
- Učitavanje podataka, filteri i mutacije u `DeckBrowser`.

Nedovršene API rute vraćaju **501**, a ne sintaksnu grešku. Starter treba da prolazi TypeScript proveru i pre tvog rada.

## Priprema pre tajmera

U ovom folderu:

```bash
npm ci
```

Ako `.env` ne postoji:

```bash
cp .env.example .env
```

Za realističnu Git vežbu napravi početnu istoriju **pre tajmera**, ako u ovom folderu još nema repozitorijuma:

```bash
git init -b main
git add .
git commit -m "Initial P3 starter"
```

Ovo je lokalna kopija, nije klon sa servera. Na stvarnom testu umesto inicijalizacije prati uputstvo za kloniranje dobijenog repoa.

Po potrebi lokalno podesi svoj Git identitet. Sada pokreni tajmer, otvori specifikaciju i napravi traženu radnu granu.

## Ako prvo želiš samo da vidiš kostur

```bash
npm run dev
```

Otvori `http://localhost:3000`.

- Videćeš demo podatke.
- Filteri se još ne primenjuju.
- Login ne može uspeti bez baze/migracije/seed-a.
- „Sačuvaj” i „Obriši” nisu povezani.
- Docker deo tek treba da uradiš.

Za punu simulaciju koristi port **3100** i kontejnerizovanu aplikaciju, prema zadatku.

## Mapa rada

| TODO | Fajl |
|---|---|
| D1 | `Dockerfile` |
| D2–D3 | `compose.yaml` |
| B1 | `src/db/schema.ts` |
| B2 | `src/db/seed.ts` |
| B3–B4 | `src/app/api/decks/route.ts` |
| B5 | `src/app/api/decks/[id]/route.ts` |
| A1 | `src/app/api/auth/logout/route.ts` |
| F1–F4 | `src/components/DeckBrowser.tsx` |

Možeš dodavati pomoćne fajlove. Ne menjaj ugovor ruta samo da bi se lakše uklopio u postojeći kod.

## Komande koje već postoje

```bash
npm run typecheck
npm run build
npm run db:migrate
npm run db:seed
```

`db:migrate` generiše **i primenjuje** migracije. Iz kontejnera koristi iste skripte preko `docker compose exec frontend ...`, kada je taj servis pokrenut.

Detaljne kriterijume za samoproveru imaš u [PROVERA.md](PROVERA.md). Nemoj ih koristiti kao zamenu za zahtev iz [ZADATAK.md](ZADATAK.md).

## Koliko pomoći da koristiš

- Prvi pokušaj: koristi prethodni vodič iz `../priprema-p3/` kad zapneš.
- Drugi pokušaj: samo specifikacija, starter i dokumentacija dozvoljena pravilima.
- Treći pokušaj: 60 minuta bez gledanja gotovih primera.

Ne piši celu autentifikaciju od nule: namerno je uglavnom data, kako bi vežbao upravo dopunjavanje startera.

## Provera početnog kostura

U zasebnoj privremenoj kopiji prošli su instalacija iz lockfile-a, TypeScript provera i production build. Sa zasebnim PostgreSQL-om provereni su početna migracija/seed i 12 HTTP provera, uključujući uspešan/neuspešan login, cookie i `/me`.

Provere potvrđuju i da nedovršene rute i dalje vraćaju `501` — zadaci nisu rešeni umesto tebe. Docker konfiguracija je namerno nepotpuna. Nisu izvršene automatizovane browser interakcije. Privremeni testni server i baza su zaustavljeni nakon provere.
