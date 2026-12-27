import mongoose, { Schema } from "mongoose";

const LessonSchema = new Schema({
  bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  position: { type: String, required: true, index: true },
  title: { type: String, required: true },
  markdown: { type: String, required: true },
  checkQuestions: [{ type: String }],
  citations: [{ title: String, url: String, excerpt: String }],
  unverifiedClaims: [{ type: String }],
  model: { type: String, required: true },
  passed: { type: Boolean, default: false }
}, { timestamps: true });

export const Lesson = mongoose.models.Lesson || mongoose.model("Lesson", LessonSchema);
