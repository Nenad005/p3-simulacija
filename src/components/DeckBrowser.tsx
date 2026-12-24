"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { demoDecks, demoSubjects } from "@/lib/demo-data";
import type { DeckDto, SubjectDto } from "@/shared/types";

export default function DeckBrowser() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<SubjectDto[]>(demoSubjects);
  const [decks, setDecks] = useState<DeckDto[]>(demoDecks);
  const [search, setSearch] = useState("");
  const [filterSubjectId, setFilterSubjectId] = useState("");
  const [name, setName] = useState("");
  const [formSubjectId, setFormSubjectId] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // TODO F1: zameni demo podatke ucitavanjem /api/subjects i /api/decks.
  // TODO F2: ucitaj odgovarajuce spilove pri promeni search/filterSubjectId.
  // Izabrani filter i predmet novog spila su namerno odvojena stanja.

  const createDeck = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO F3: POST, loading/error, reset forme i osvezavanje prikaza nakon uspeha.
    setError("TODO F3: forma jos ne salje podatke API-ju.");
  };

  const deleteDeck = async (id: string) => {
    // TODO F4: DELETE; ukloni iz prikaza tek nakon uspesnog odgovora.
    setError(`TODO F4: brisanje spila ${id} nije povezano.`);
  };

  return (
    <div className="stack">
      <section className="intro">
        <p className="eyebrow">STARTER / SIMULACIJA P3</p>
        <h1>Moji špilovi za učenje</h1>
        <p className="muted">Pronađi špil po nazivu i predmetu ili dodaj novi.</p>
      </section>

      <aside className="notice">
        Početna verzija prikazuje demo podatke. Filteri i CRUD još nisu povezani.
        Kada završiš povezivanje sa bazom, ukloni ovo obaveštenje.
      </aside>

      <section className="panel filters">
        <div className="stack">
          <label htmlFor="search">Pretraga špilova</label>
          <input id="search" placeholder="npr. Docker" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="stack">
          <label htmlFor="filter-subject">Predmet za prikaz</label>
          <select id="filter-subject" value={filterSubjectId}
            onChange={(e) => setFilterSubjectId(e.target.value)}>
            <option value="">Svi predmeti</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>{subject.name}</option>
            ))}
          </select>
        </div>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="workspace">
        <section className="panel stack">
          <div className="row spread">
            <h2>Špilovi</h2>
            <span className="muted">{decks.length} rezultata</span>
          </div>
          {loading ? <p role="status">Učitavanje...</p> : decks.length === 0 ? (
            <p>Nema špilova za izabrane filtere.</p>
          ) : (
            <ul className="deck-list">
              {decks.map((deck) => (
                <li key={deck.id} className="deck-item">
                  <div>
                    <h3>{deck.name}</h3>
                    <p className="muted">
                      {subjects.find((subject) => subject.id === deck.subjectId)?.name ?? "Nepoznat predmet"}
                    </p>
                  </div>
                  {user && (
                    <button className="danger" type="button" disabled={busy}
                      onClick={() => void deleteDeck(deck.id)}>Obriši</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel stack">
          <h2>Novi špil</h2>
          {user ? (
            <form onSubmit={createDeck} className="stack">
              <label htmlFor="deck-name">Naziv</label>
              <input id="deck-name" value={name} required maxLength={100}
                disabled={busy} onChange={(e) => setName(e.target.value)} />
              <label htmlFor="form-subject">Predmet novog špila</label>
              <select id="form-subject" value={formSubjectId} required disabled={busy}
                onChange={(e) => setFormSubjectId(e.target.value)}>
                <option value="">Izaberi predmet</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
              </select>
              <button className="primary" disabled={busy}>{busy ? "Čuvanje..." : "Sačuvaj špil"}</button>
            </form>
          ) : (
            <p className="muted"><Link href="/login">Prijavi se</Link> za kreiranje i brisanje špilova.</p>
          )}
        </section>
      </div>
    </div>
  );
}
