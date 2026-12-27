import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Book } from "@/models/Book";

function extractText(html: string) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 50000);
}

type SourceRecord = { status: string; title: string; url: string; fetchedText: string; fetchError: string; fetchedAt?: Date };

export async function POST(_: Request, { params }: { params: Promise<{ bookId: string }> }) {
  try {
    await connectToDatabase();
    const { bookId } = await params;
    const book = await Book.findById(bookId);
    if (!book) return NextResponse.json({ error: "Book not found." }, { status: 404 });
    const sources = await Promise.all(book.sources.map(async (source: SourceRecord) => {
      if (source.status !== "approved") return source;
      try {
        const response = await fetch(source.url, { headers: { "User-Agent": "AstegonTutor/1.0" }, signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        source.fetchedText = extractText(await response.text());
        source.status = "fetched";
        source.fetchError = "";
        source.fetchedAt = new Date();
      } catch (error) {
        source.status = "failed";
        source.fetchError = error instanceof Error ? error.message : "Fetch failed.";
      }
      return source;
    }));
    book.sources = sources;
    book.changeLog.push({ action: "sources_fetched", detail: "Approved source pages were fetched; failures are shown per source." });
    await book.save();
    return NextResponse.json({ book });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to fetch sources." }, { status: 502 });
  }
}
