# P3 — Flashcards: dopuna full-stack aplikacije

> **Nezvanična simulacija.** Zahteve i bodovanje ispod osmislio sam za tvoju pripremu; ne predstavljaju najavu stvarnog testa.

**Vreme:** 60 minuta  
**Ukupno:** 25 poena  
**Oblasti:** Docker 5, Next.js full-stack 15, Git 5

## Kontekst

Dobili ste delimično implementiranu aplikaciju za pregled i kreiranje špilova za učenje. Svaki špil pripada jednom predmetu. Gosti mogu pregledati i filtrirati špilove, a prijavljeni korisnici mogu kreirati i brisati špilove.

Osnovni UI, prijava korisnika, auth helperi i deo baze već postoje. Potrebno je dopuniti nedostajuće delove i povezati aplikaciju sa stvarnim podacima.

**Ne pravite novu aplikaciju od početka. Ne dodajte odvojen Express backend.**

Servis `frontend` je Next.js aplikacija koja sadrži i UI i API.

---

## 1. Docker i Compose — 5 poena

### 1.1. Razvojni Dockerfile — 1 poen

Dopuniti postojeći `Dockerfile`:

- zadržati osnovu `node:24-alpine` i radni direktorijum `/app`;
- instalirati zavisnosti na osnovu `package.json` i `package-lock.json`;
- kopirati aplikaciju;
- navesti port `3000`;
- pokretati `npm run dev`.

Dozvoljeni su `npm ci` i `npm install`. Production build nije zahtev ove simulacije.

### 1.2. Aplikacioni servis — 1 poen

Servis `frontend`:

- gradi se iz korena projekta;
- dostupan je na **`http://localhost:3100`**;
- unutar kontejnera koristi port `3000`;
- dobija potrebne promenljive okruženja;
- koristi bind mount koda i odvojene volumene za `/app/node_modules` i `/app/.next`.

### 1.3. PostgreSQL i povezivanje — 2 poena

Servis mora biti nazvan **`database`** i koristiti:

| Parametar | Vrednost |
|---|---|
| Image | `postgres:17` |
| Korisnik | `student` |
| Lozinka | `studentpass` |
| Baza | `p3_flashcards` |
| Port na računaru | `5544` |
| Port u kontejneru | `5432` |

Podaci baze čuvaju se u named volume-u čiji je Compose ključ `p3_pgdata`.

Aplikacija mora koristiti odgovarajući interni DB URL, dok komande pokrenute na hostu koriste host port.

`JWT_SECRET` mora biti dostupan aplikacionom procesu. Ne sme imati `NEXT_PUBLIC_` prefiks.

Eksplicitno imenovana mreža i `container_name` nisu zahtev; podrazumevana Compose mreža je dozvoljena.

### 1.4. Spremnost i izvršavanje — 1 poen

- Baza ima healthcheck pomoću `pg_isready`.
- Aplikacija zavisi od `service_healthy` stanja baze.
- Interval i timeout: `5s`; broj pokušaja: `10`.
- Na kraju izrade oba servisa su pokrenuta, a aplikacija dostupna na traženom portu.
- Običan `docker compose down` ne sme obrisati podatke baze.

Migracije i seed smeju se izvršavati ručno; nije potrebno dodavati poseban servis za njih.

---

## 2. Next.js full-stack — 15 poena

### 2.1. Model i početni podaci — 2 poena

U `src/db/schema.ts` dopuniti tabelu `decks`:

- dodati `subjectId`, UUID tip;
- SQL ime kolone je **`subject_id`**;
- kolona je obavezna;
- strani ključ referencira `subjects.id`.

Sačuvati postojeće kolone i tabele.

Generisati i primeniti migraciju. Dopuniti seed tako da, uz već date korisnika i predmete, postoje:

| ID špila | Naziv | ID predmeta |
|---|---|---|
| `00000000-0000-0000-0000-000000000201` | `Docker osnove` | `00000000-0000-0000-0000-000000000101` |
| `00000000-0000-0000-0000-000000000202` | `SQL upiti` | `00000000-0000-0000-0000-000000000102` |

Konstante su date u `src/shared/fixture-ids.ts`. Ponovljen seed ne sme praviti duplikate.

Date su ove vrednosti:

| Predmet | ID |
|---|---|
| Internet tehnologije | `00000000-0000-0000-0000-000000000101` |
| Baze podataka | `00000000-0000-0000-0000-000000000102` |

**Seed nalog:** `student@example.com` / `test1234`.

### 2.2. Pregled i filtriranje špilova — 3 poena

Implementirati **`GET /api/decks`**.

Ruta je javna i vraća status `200` i niz objekata oblika:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000201",
    "name": "Docker osnove",
    "subjectId": "00000000-0000-0000-0000-000000000101"
  }
]
```

Pravila:

- Podaci se čitaju Drizzle upitom iz PostgreSQL-a, ne iz demo fajla.
- Rezultat je sortiran po `name` rastuće, zatim po `id` rastuće radi stabilnosti.
- `subjectId` query parametar je opcion i filtrira po **predmetu**.
- `search` query parametar je opcion; ukloniti početne/završne razmake i pretraživati `name` bez razlikovanja velikih i malih slova.
- Ako su oba filtera data, primenjuju se zajedno.
- Bez filtera vraćaju se svi špilovi.
- Prazna pretraga ponaša se kao da nije prosleđena.
- Prisutan `subjectId` koji nije UUID standardnog tekstualnog oblika daje `400`; prazan `subjectId=` takođe daje `400`.
- Pretraga duža od 100 karaktera nakon trimovanja daje `400`.
- Ispravan ID predmeta koji ne postoji daje `200` i `[]`.
- Prazan rezultat je `200` i `[]`, ne `404`.

Nije potrebno posebno escape-ovati SQL LIKE wildcard-e `%` i `_` u ovoj simulaciji.

Primeri:

```text
GET /api/decks
GET /api/decks?search=docker
GET /api/decks?subjectId=00000000-0000-0000-0000-000000000101
GET /api/decks?subjectId=00000000-0000-0000-0000-000000000101&search=docker
```

### 2.3. Kreiranje špila — 4 poena

Implementirati **`POST /api/decks`**.

Ruta zahteva prijavu. Koristiti već dati `requireUser` helper.

Ulaz:

```json
{
  "name": "Priprema za P3",
  "subjectId": "00000000-0000-0000-0000-000000000101"
}
```

Pravila:

1. Najpre proveriti prijavu: gost dobija `401`.
2. Telo mora biti JSON objekat; neispravan JSON ili drugi tip tela daje `400`.
3. `name` mora biti string, trimuje se i mora imati 1–100 karaktera.
4. `subjectId` mora biti UUID string; druga vrednost daje `400`.
5. Predmet mora postojati; inače vratiti `404`.
6. Unos se čuva u bazi.
7. Uspeh: `201` i kreirani objekat **`{ id, name, subjectId }`**.

ID generiše baza. Dodatna ulazna polja ignorisati; ne dozvoliti klijentu da bira ID.

Ne treba implementirati vlasništvo: svaki prijavljen korisnik sme kreirati špil.

### 2.4. Brisanje špila — 2 poena

Implementirati **`DELETE /api/decks/[id]`**.

Pravila:

- Najpre proveriti prijavu: gost dobija `401`.
- `params` se čita prema Next.js 15 konvenciji.
- Neispravan UUID daje `400`.
- Špil koji ne postoji daje `404`.
- Briše se samo špil sa traženim ID-jem.
- Uspeh: `200` i **`{ "ok": true }`**.
- Ponovljen DELETE istog, već obrisanog ID-ja daje `404`.

Svaki prijavljen korisnik sme obrisati bilo koji špil. Ne dodavati `ownerId`.

PATCH/PUT i ekran detalja nisu zahtev.

### 2.5. Frontend integracija — 3 poena

Dopuniti postojeći `src/components/DeckBrowser.tsx`:

- Predmete učitati iz već implementiranog `/api/subjects`.
- Špilove učitavati iz `/api/decks`.
- Ukloniti demo podatke kao izvor prikaza.
- Promena pretrage ili filtera učitava odgovarajući rezultat **sa servera**.
- Za „Svi predmeti” izostaviti `subjectId` query parametar.
- Prikazati učitavanje, prazan rezultat i poruku greške.
- Prijavljen korisnik može kreirati špil kroz postojeću formu.
- Nakon uspešnog kreiranja isprazniti formu i uskladiti listu sa aktivnim filterima.
- Prijavljen korisnik može obrisati špil.
- Listu ne menjati kao da je zahtev uspeo ako je server vratio grešku.
- Onemogućiti ponovno slanje mutacije dok traje.
- Gost vidi listu i poziv na prijavu, ali ne i aktivnu formu/dugmad za mutacije.

Posle refresh-a stranice prikaz mora odgovarati stvarnom sadržaju baze.

Već urađen CSS ne treba menjati. Debounce, dodatni paketi i posebne biblioteke za fetch nisu zahtev.

### 2.6. Odjava — 1 poen

Dopuniti **`POST /api/auth/logout`**:

- ukloniti postojeći auth cookie na serveru;
- koristiti odgovarajuće ime i path;
- vratiti `200` i `{ "ok": true }`;
- odjava je dozvoljena i ako korisnik već nije prijavljen.

Već dati Navbar/AuthProvider nakon uspešnog odgovora treba da prikažu gosta. Posle reload-a korisnik ostaje odjavljen.

Ne menjati gotov login bez potrebe.

### Zajednički API zahtevi

- Kontrolisane greške vraćaju JSON **`{ "error": "poruka" }`**.
- Tekst poruke je proizvoljan i smislen; navedeni status i oblik JSON-a su obavezni.
- Neočekivana greška daje `500`, bez vraćanja kompletnog DB error-a klijentu.
- Lozinka, `passHash` i JWT tajna nikada se ne vraćaju kroz podatke o korisniku/špilu.
- Prazan rezultat ne sme prikrivati neuspešan upit.

---

## 3. Git i predaja — 5 poena

Polazi se od pripremljenog početnog commit-a startera.

1. Napraviti radnu granu **`p3-vezba`** — **1 poen**.
2. Evidentirati svoj rad kroz najmanje **dva smislena commit-a**, mimo početnog starter commit-a — **2 poena**.
3. Konfigurisati remote nazvan **`submission`**, koji pokazuje na **vaš** vežba-repozitorijum — **1 poen**.
4. Push-ovati `p3-vezba` i proveriti da udaljena grana sadrži poslednji commit — **1 poen**.

Ne šaljite izmene na nastavni repozitorijum.

Ne commit-ovati `.env`, `node_modules`, `.next`, cookie jar ili tajne. Commit-ovati izvorni kod, Docker konfiguraciju, lockfile i generisane migracije.

Za offline vežbu dozvoljen je zaseban lokalni bare remote umesto GitHub-a; napraviti ga van foldera startera i koristiti iste zahteve za naziv remote-a/grane. Ovo je olakšica ove simulacije, ne pravilo stvarnog P3.

### Predaja u ovoj simulaciji

Na kraju pripremiti:

- URL/putanju submission repozitorijuma;
- naziv grane;
- SHA poslednjeg commit-a;
- pokrenutu aplikaciju na `localhost:3100`.

Za stvarni P3 važi stvarno uputstvo za predaju, ne ova lista.

---

## 4. Pregled bodovanja

| Oblast | Poeni |
|---|---:|
| Dockerfile | 1 |
| App servis | 1 |
| PostgreSQL, env i trajni podaci | 2 |
| Healthcheck i pokrenuti servisi | 1 |
| Model, migracija i seed | 2 |
| GET lista i filteri | 3 |
| POST i validacija/prijava | 4 |
| DELETE | 2 |
| Frontend integracija | 3 |
| Logout | 1 |
| Git | 5 |
| **Ukupno** | **25** |

Parcijalno ocenjujte funkcionalne celine. Npr. dobar GET ne prestaje da vredi zato što DELETE nije završen.

## 5. Šta se ne traži

- Razvoj aplikacije od nule.
- Registracija korisnika.
- Promena korisničkog profila.
- Vlasništvo nad špilovima.
- Flashcard pitanja/odgovori i igranje.
- Upload/slike.
- Paginacija.
- Pisanje automatizovanih testova.
- Production deployment, Kubernetes ili CI/CD.

**Cilj:** mali, funkcionalan vertikalni prolaz: Docker → baza → Drizzle → API → UI → Git.
