import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Book } from "@/models/Book";
import { generatePlan } from "@/lib/gemini";
import { DocumentChunk } from "@/models/DocumentChunk";

export async function POST(_: Request, { params }: { params: Promise<{ bookId: string }> }) {
  try {
    await connectToDatabase();
    const { bookId } = await params;
    const book = await Book.findById(bookId).lean();
    if (!book) return NextResponse.json({ error: "Book not found." }, { status: 404 });
    const documentChunks = await DocumentChunk.find({ bookId }).sort({ createdAt: 1 }).limit(24).lean();
    const documentContext = documentChunks.map((chunk) => `DOCUMENT SECTION ${chunk.index + 1}:\n${chunk.text}`).join("\n\n");
    const plan = await generatePlan({ topic: book.topic, level: book.level, goal: book.goal, style: book.style, context: [book.context ?? "", documentContext].filter(Boolean).join("\n\n") });
    const updated = await Book.findByIdAndUpdate(bookId, { sources: plan.sources.map((source) => ({ ...source, status: "proposed" })), contents: plan.contents, $push: { changeLog: { action: "generated", detail: "Draft sources and contents generated for review." } } }, { new: true, runValidators: true }).lean();
    return NextResponse.json({ book: updated });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to generate the plan." }, { status: 502 });
  }
}
