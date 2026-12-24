# Samoprovera nakon izrade

Ovo nije rešenje. Koristi nakon svog pokušaja, ili kao kontrolnu listu tokom prvog učenja.

## 1. Okruženje

- [ ] `docker compose config` prolazi.
- [ ] `docker compose ps` prikazuje oba servisa.
- [ ] Baza postaje healthy.
- [ ] `http://localhost:3100` otvara aplikaciju.
- [ ] Migracija je generisana i primenjena.
- [ ] Seed može da se izvrši dvaput bez duplikata.
- [ ] DB sadrži korisnika, dva predmeta i dva špila.

Nemoj koristiti `down -v` kao način popravljanja baze bez razumevanja gubitka podataka.

## 2. Javne rute

```bash
curl -i http://localhost:3100/api/subjects
curl -i http://localhost:3100/api/decks
curl -i 'http://localhost:3100/api/decks?search=DOCKER'
curl -i 'http://localhost:3100/api/decks?subjectId=00000000-0000-0000-0000-000000000102'
curl -i 'http://localhost:3100/api/decks?subjectId=nije-id'
```

Očekivano na početnim seed podacima:

- predmeti: dva reda;
- svi špilovi: dva reda;
- `DOCKER`: samo `Docker osnove`;
- drugi predmet: samo `SQL upiti`;
- neispravan ID: `400`.

Broj redova se menja ako si već kreirao/brisao podatke.

## 3. Prijava i kreiranje

Privremeni cookie jar, u istom terminalu:

```bash
COOKIE_JAR="$(mktemp)"
```

```bash
curl -i -c "$COOKIE_JAR" -X POST http://localhost:3100/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"student@example.com","password":"test1234"}'
```

```bash
curl -i -b "$COOKIE_JAR" http://localhost:3100/api/auth/me
curl -i -b "$COOKIE_JAR" -X POST http://localhost:3100/api/decks \
  -H 'Content-Type: application/json' \
  -d '{"name":"  Probni spil  ","subjectId":"00000000-0000-0000-0000-000000000101"}'
```

Očekivano:

- login: `200`, javna polja korisnika i `Set-Cookie`;
- me: `200`, `{ user: ... }`;
- create: `201`, objekat sa novim ID-jem i nazivom `Probni spil`.

Bez cookie-ja isti POST mora dati `401`, ne uspešan upis.

## 4. Negativni slučajevi sa prijavom

Isprobaj POST sa:

- neispravnim JSON-om;
- `null` ili nizom umesto objekta;
- nedostajućim nazivom;
- nazivom brojem `123`;
- nazivom `"   "`;
- nazivom dužim od 100 karaktera;
- pogrešnim `subjectId` formatom;
- ispravnim UUID-om predmeta koji ne postoji.

Prvih sedam slučajeva: `400`. Poslednji: `404`.

Proveri da neuspešan POST nije povećao broj redova u bazi.

## 5. Brisanje

Uzmi ID kreiranog probnog špila iz stvarnog odgovora:

```bash
DECK_ID='ovde-upisi-id-probnog-spila'
```

```bash
curl -i -b "$COOKIE_JAR" -X DELETE "http://localhost:3100/api/decks/$DECK_ID"
curl -i -b "$COOKIE_JAR" -X DELETE "http://localhost:3100/api/decks/$DECK_ID"
```

Prvi put `200 { "ok": true }`, drugi put `404`.

Bez cookie-ja mora dati `401`. Brisanje jednog reda ne sme obrisati druge špilove.

## 6. Odjava

```bash
curl -i -b "$COOKIE_JAR" -c "$COOKIE_JAR" \
  -X POST http://localhost:3100/api/auth/logout
curl -i -b "$COOKIE_JAR" http://localhost:3100/api/auth/me
```

Očekivano: logout `200 { "ok": true }`, zatim `/me` daje `{ "user": null }`.

Jar sadrži token. Ne commit-uj ga.

## 7. Browser

- [ ] UI učitava podatke iz API-ja, ne demo fajla.
- [ ] Gost vidi listu i filtere.
- [ ] Filter predmeta vraća samo odgovarajuće špilove.
- [ ] Pretraga i predmet rade zajedno.
- [ ] „Svi predmeti” vraća sve koji odgovaraju pretrazi.
- [ ] Prijava prikazuje ime korisnika.
- [ ] Unos špila se zaista čuva i opstaje posle reload-a.
- [ ] Špil koji ne odgovara aktivnom filteru ne pojavljuje se pogrešno u listi.
- [ ] Brisanje uklanja pravi špil.
- [ ] HTTP greška se prikazuje, ne tretira se kao uspeh.
- [ ] Loading i prazan rezultat se razlikuju.
- [ ] Logout + reload ostavlja korisnika odjavljenim.
- [ ] Demo obaveštenje je uklonjeno tek kada je integracija završena.

## 8. Git

```bash
git status -sb
git branch --show-current
git log -5 --oneline
git remote -v
git rev-parse HEAD
git ls-remote --heads submission p3-vezba
```

- [ ] Grana je `p3-vezba`.
- [ ] Postoje bar dva tvoja smislena commit-a.
- [ ] Migracije su commit-ovane.
- [ ] Nema tajni/build artefakata.
- [ ] Submission SHA odgovara poslednjem lokalnom commit-u.
- [ ] Predaja nije ostala samo lokalno.
