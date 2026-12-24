import { db } from "./index";
import { subjects, users } from "./schema";
import { SUBJECT_IDS } from "../shared/fixture-ids";
import bcrypt from "bcrypt";

async function main() {
  try {
    const passHash = await bcrypt.hash("test1234", 10);

    await db.transaction(async (tx) => {
      await tx.insert(users).values({
        id: "00000000-0000-0000-0000-000000000001",
        name: "P3 Student",
        email: "student@example.com",
        passHash,
      }).onConflictDoNothing();

      await tx.insert(subjects).values([
        { id: SUBJECT_IDS.ITEH, name: "Internet tehnologije" },
        { id: SUBJECT_IDS.DATABASES, name: "Baze podataka" },
      ]).onConflictDoNothing();

      // TODO B2: nakon dopune seme ubaci dva spila iz specifikacije.
      // Koristi fiksne DECK_IDS, postojece SUBJECT_IDS i ne pravi duplikate.
    });

    console.log("Seed zavrsen. Proveri da li si dopunio i TODO B2.");
  } catch (error) {
    console.error("Seed nije uspeo:", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void main();
