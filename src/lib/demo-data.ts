import { DECK_IDS, SUBJECT_IDS } from "@/shared/fixture-ids";
import type { DeckDto, SubjectDto } from "@/shared/types";

// Namerno: pocetni ekran radi bez baze. Ovo NIJE resenje UI dela.
// Zavrsena aplikacija mora ucitavati stvarne podatke iz API-ja.
export const demoSubjects: SubjectDto[] = [
  { id: SUBJECT_IDS.ITEH, name: "Internet tehnologije" },
  { id: SUBJECT_IDS.DATABASES, name: "Baze podataka" },
];

export const demoDecks: DeckDto[] = [
  { id: DECK_IDS.DOCKER, name: "Docker osnove", subjectId: SUBJECT_IDS.ITEH },
  { id: DECK_IDS.SQL, name: "SQL upiti", subjectId: SUBJECT_IDS.DATABASES },
];
