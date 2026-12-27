"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { FileText, Upload } from "lucide-react";

type DocumentItem = { _id: string; name: string; size: number; status: string; chunkCount: number; error?: string };
const sizeLabel = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function DocumentUpload({ bookId }: { bookId: string }) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  async function load() { const response = await fetch(`/api/books/${bookId}/documents`); const result = await response.json(); if (response.ok) setDocuments(result.documents ?? []); }
  // Synchronize the document list with the current book when the planning route opens.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, [bookId]);
  async function upload(event: ChangeEvent<HTMLInputElement>) { const file = event.target.files?.[0]; if (!file) return; setBusy(true); setMessage(""); const data = new FormData(); data.append("file", file); const response = await fetch(`/api/books/${bookId}/documents`, { method: "POST", body: data }); const result = await response.json(); if (!response.ok) setMessage(result.error ?? "Unable to process document."); else { setMessage(`${file.name} is ready as ${result.document.chunkCount} searchable sections.`); await load(); } setBusy(false); event.target.value = ""; }
  return <section className="mb-8 rounded-3xl border border-[#d9ded5] bg-white/70 p-6 dark:border-[#2a352c] dark:bg-[#172019]"><div className="flex items-start justify-between gap-4"><div><div className="flex items-center gap-2"><FileText size={18} className="text-[#b05b38]" /><h2 className="text-xl font-semibold">Your learning sources</h2></div><p className="mt-2 max-w-2xl text-sm leading-6 text-[#66736b]">Add a small PDF, DOCX, Markdown, text, or HTML file. Astegon extracts searchable sections; the original file is not stored in MongoDB.</p></div><label className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#1c5b43] px-3 py-2 text-sm font-semibold text-white"><Upload size={15} />{busy ? "Processing…" : "Add document"}<input type="file" accept=".pdf,.docx,.md,.txt,.html,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown,text/html" onChange={upload} disabled={busy} className="hidden" /></label></div>{message && <p className="mt-4 rounded-lg bg-[#edf3ed] px-3 py-2 text-sm text-[#1c5b43]">{message}</p>}<div className="mt-4 grid gap-2">{documents.map((document) => <div key={document._id} className="flex items-center justify-between rounded-xl border border-[#d9ded5] px-3 py-2 text-sm dark:border-[#2a352c]"><span className="flex min-w-0 items-center gap-2"><FileText size={15} className="shrink-0 text-[#7a877e]" /><span className="truncate">{document.name}</span></span><span className="ml-3 shrink-0 text-xs text-[#7a877e]">{document.status === "ready" ? `${document.chunkCount} sections · ${sizeLabel(document.size)}` : document.status}</span></div>)}</div><p className="mt-3 text-xs text-[#8b968e]">Free-first limit: 10 MB per file while local extraction is enabled.</p></section>;
}
