import mongoose, { Schema } from "mongoose";

const NoteSchema = new Schema({
  bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  position: { type: String, required: true },
  selectedText: { type: String, default: "" },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  citations: [{ title: String, url: String, excerpt: String }],
}, { timestamps: true });

export const Note = mongoose.models.Note || mongoose.model("Note", NoteSchema);
