import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { HttpError } from "@/lib/http";
import type { UserDto } from "@/shared/types";

export const AUTH_COOKIE = "p3_auth";

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error("JWT_SECRET nije postavljen");
  return value;
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function signToken(user: UserDto) {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    secret(),
    { algorithm: "HS256", expiresIn: "7d" },
  );
}

export async function getCurrentUser(): Promise<UserDto | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const jwtSecret = secret();
  let userId: string;
  try {
    const payload = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
    if (typeof payload === "string" || typeof payload.sub !== "string") return null;
    userId = payload.sub;
  } catch {
    return null;
  }

  const [user] = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
  }).from(users).where(eq(users.id, userId)).limit(1);

  return user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Potrebna je prijava");
  return user;
}
