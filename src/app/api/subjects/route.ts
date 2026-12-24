import { NextResponse } from "next/server";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { handleError } from "@/lib/http";

export async function GET() {
  try {
    const rows = await db.select({
      id: subjects.id,
      name: subjects.name,
    }).from(subjects).orderBy(subjects.name, subjects.id);
    return NextResponse.json(rows);
  } catch (error) {
    return handleError(error);
  }
}
