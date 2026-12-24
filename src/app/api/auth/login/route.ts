import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AUTH_COOKIE, cookieOptions, signToken } from "@/lib/auth";
import { handleError, HttpError, readJsonObject } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const body = await readJsonObject(req);
    if (typeof body.email !== "string" || typeof body.password !== "string") {
      throw new HttpError(400, "Unesi email i lozinku");
    }
    const email = body.email.trim().toLowerCase();
    if (
      !email || email.length > 255 || !body.password ||
      Buffer.byteLength(body.password, "utf8") > 72
    ) {
      throw new HttpError(400, "Neispravni podaci");
    }

    const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!row || !(await bcrypt.compare(body.password, row.passHash))) {
      throw new HttpError(401, "Pogresan email ili lozinka");
    }

    const user = { id: row.id, name: row.name, email: row.email };
    const res = NextResponse.json(user);
    res.cookies.set(AUTH_COOKIE, signToken(user), cookieOptions());
    return res;
  } catch (error) {
    return handleError(error);
  }
}
