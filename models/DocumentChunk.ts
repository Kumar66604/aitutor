import mongoose, { Schema } from "mongoose";

const DocumentChunkSchema = new Schema({
  documentId: { type: Schema.Types.ObjectId, ref: "Document", required: true, index: true },
  bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  index: { type: Number, required: true },
  heading: { type: String, default: "" },
  text: { type: String, required: true },
  pageNumber: { type: Number },
}, { timestamps: true });

export const DocumentChunk = mongoose.models.DocumentChunk || mongoose.model("DocumentChunk", DocumentChunkSchema);
