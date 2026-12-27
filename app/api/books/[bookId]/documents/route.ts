import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Book } from "@/models/Book";
import { Document } from "@/models/Document";
import { DocumentChunk } from "@/models/DocumentChunk";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

const MAX_SIZE = 10 * 1024 * 1024;
const allowedTypes = new Set(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain", "text/markdown", "text/html"]);

function stripHtml(value: string) { return value.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); }
function makeChunks(text: string) { const words = text.split(/\s+/).filter(Boolean); const chunks: string[] = []; for (let index = 0; index < words.length; index += 900) chunks.push(words.slice(index, index + 900).join(" ")); return chunks.filter((chunk) => chunk.length > 30); }

async function extractText(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf") { const parser = new PDFParse({ data: buffer }); try { return (await parser.getText()).text.trim(); } finally { await parser.destroy(); } }
  if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return (await mammoth.extractRawText({ buffer })).value.trim();
  return file.type === "text/html" ? stripHtml(buffer.toString("utf8")) : buffer.toString("utf8").trim();
}

export async function GET(_: Request, { params }: { params: Promise<{ bookId: string }> }) {
  await connectToDatabase(); const { bookId } = await params;
  return NextResponse.json({ documents: await Document.find({ bookId }).sort({ createdAt: -1 }).lean() });
}

export async function POST(request: Request, { params }: { params: Promise<{ bookId: string }> }) {
  let documentRecord: { _id: unknown } | null = null;
  try {
    const { bookId } = await params; await connectToDatabase();
    if (!await Book.exists({ _id: bookId })) return NextResponse.json({ error: "Book not found." }, { status: 404 });
    const formData = await request.formData(); const file = formData.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF, DOCX, Markdown, text, or HTML file." }, { status: 400 });
    if (!allowedTypes.has(file.type)) return NextResponse.json({ error: "Unsupported file type." }, { status: 415 });
    if (file.size > MAX_SIZE) return NextResponse.json({ error: "This first version supports files up to 10 MB. Large-file storage will use Drive/object storage later." }, { status: 413 });
    const created = await Document.create({ bookId, name: file.name, mimeType: file.type, size: file.size }); documentRecord = created;
    const text = await extractText(file); const chunks = makeChunks(text);
    if (!chunks.length) throw new Error("No readable text was found in this file.");
    await DocumentChunk.insertMany(chunks.map((chunk, index) => ({ documentId: created._id, bookId, index, text: chunk })));
    const updated = await Document.findByIdAndUpdate(created._id, { status: "ready", chunkCount: chunks.length }, { new: true }).lean();
    return NextResponse.json({ document: updated }, { status: 201 });
  } catch (error) {
    if (documentRecord) await Document.findByIdAndUpdate(documentRecord._id, { status: "failed", error: error instanceof Error ? error.message : "Unable to process document." });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to process document." }, { status: 422 });
  }
}
