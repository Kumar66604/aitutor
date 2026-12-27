import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Book } from "@/models/Book";

export async function GET(_: Request, { params }: { params: Promise<{ bookId: string }> }) {
  try {
    await connectToDatabase();
    const { bookId } = await params;
    const book = await Book.findById(bookId).lean();
    if (!book) return NextResponse.json({ error: "Book not found." }, { status: 404 });
    return NextResponse.json({ book });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load book." }, { status: 503 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ bookId: string }> }) {
  try {
    const { bookId } = await params;
    const body = (await request.json()) as { sources?: unknown; contents?: unknown; status?: unknown; changeLog?: unknown };
    const update: Record<string, unknown> = {};
    if (body.sources) update.sources = body.sources;
    if (body.contents) update.contents = body.contents;
    if (body.status === "planning" || body.status === "locked") update.status = body.status;
    if (Array.isArray(body.changeLog)) update.changeLog = body.changeLog;
    await connectToDatabase();
    if (body.status === "locked") {
      const current = await Book.findById(bookId).lean();
      if (!current) return NextResponse.json({ error: "Book not found." }, { status: 404 });
      const contents = current.contents as { chapters: { subtopics: unknown[] }[] }[];
      const lessonCount = contents.reduce((total, part) => total + part.chapters.reduce((count, chapter) => count + chapter.subtopics.length, 0), 0);
      if (lessonCount === 0) return NextResponse.json({ error: "Add at least one curriculum outcome before locking." }, { status: 422 });
    }
    const book = await Book.findByIdAndUpdate(bookId, update, { new: true, runValidators: true }).lean();
    if (!book) return NextResponse.json({ error: "Book not found." }, { status: 404 });
    return NextResponse.json({ book });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update book." }, { status: 503 });
  }
}
