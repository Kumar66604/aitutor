import mongoose, { Schema } from "mongoose";

const SourceSchema = new Schema({
  url: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  status: { type: String, enum: ["proposed", "approved", "rejected", "fetched", "failed"], default: "proposed" },
  version: { type: String, default: "" },
  fetchedText: { type: String, default: "" },
  fetchError: { type: String, default: "" },
  fetchedAt: { type: Date },
}, { _id: true });

const SubtopicSchema = new Schema({
  title: { type: String, required: true },
  outcome: { type: String, required: true },
  depth: { type: String, enum: ["core", "deep"], default: "core" },
  order: { type: Number, required: true },
}, { _id: true });

const ChapterSchema = new Schema({
  title: { type: String, required: true },
  outcome: { type: String, required: true },
  order: { type: Number, required: true },
  subtopics: { type: [SubtopicSchema], default: [] },
}, { _id: true });

const PartSchema = new Schema({
  title: { type: String, required: true },
  order: { type: Number, required: true },
  chapters: { type: [ChapterSchema], default: [] },
}, { _id: true });

const BookSchema = new Schema({
  topic: { type: String, required: true, trim: true },
  context: { type: String, default: "", trim: true },
  level: { type: String, required: true },
  goal: { type: String, required: true },
  style: { type: String, required: true },
  status: { type: String, enum: ["planning", "locked"], default: "planning" },
  sources: { type: [SourceSchema], default: [] },
  contents: { type: [PartSchema], default: [] },
  changeLog: { type: [{ action: String, detail: String, createdAt: { type: Date, default: Date.now } }], default: [] },
  currentPosition: { type: String, default: "" },
}, { timestamps: true });

export const Book = mongoose.models.Book || mongoose.model("Book", BookSchema);
