import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Book } from "@/models/Book";

export async function GET() {
  try {
    await connectToDatabase();
    const books = await Book.find({}).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ books });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load books." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    for (const field of ["topic", "level", "goal", "style"] as const) {
      if (typeof body[field] !== "string" || !body[field].trim()) return NextResponse.json({ error: `${field} is required.` }, { status: 400 });
    }
    if (body.context !== undefined && typeof body.context !== "string") return NextResponse.json({ error: "context must be text." }, { status: 400 });
    await connectToDatabase();
    const book = await Book.create({ topic: body.topic, level: body.level, goal: body.goal, context: body.context ?? "", style: body.style, changeLog: [{ action: "created", detail: "Learning plan created." }] });
    return NextResponse.json({ book }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create book." }, { status: 503 });
  }
}
