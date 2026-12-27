import mongoose, { Schema } from "mongoose";

const DocumentSchema = new Schema({
  bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  name: { type: String, required: true, trim: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  status: { type: String, enum: ["processing", "ready", "failed"], default: "processing" },
  chunkCount: { type: Number, default: 0 },
  error: { type: String, default: "" },
}, { timestamps: true });

export const Document = mongoose.models.Document || mongoose.model("Document", DocumentSchema);
