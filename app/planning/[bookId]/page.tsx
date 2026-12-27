"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import DocumentUpload from "@/app/components/DocumentUpload";

type Source = { _id?: string; title: string; url: string; version?: string; status: string };
type Subtopic = { title: string; outcome: string; order: number };
type Chapter = { title: string; outcome: string; order: number; subtopics: Subtopic[] };
type Part = { title: string; order: number; chapters: Chapter[] };
type Book = { _id: string; topic: string; level: string; goal: string; style: string; status: string; sources: Source[]; contents: Part[] };

function PlanningContent() {
  const { bookId } = useParams<{ bookId: string }>();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() { const response = await fetch(`/api/books/${bookId}`); const result = await response.json(); if (!response.ok) setError(result.error); else setBook(result.book); }
  // This effect synchronizes the route parameter with persisted server state.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, [bookId]);

  async function generate() { setBusy(true); setError(""); const response = await fetch(`/api/books/${bookId}/generate-plan`, { method: "POST" }); const result = await response.json(); if (!response.ok) setError(result.error); else setBook(result.book); setBusy(false); }
  async function approveAndLock() {
    if (!book || book.contents.length === 0) return setError("Generate or add contents before locking.");
    if (book.sources.some((source) => source.status !== "approved" && source.status !== "fetched")) return setError("Approve every source before locking the contents.");
    setBusy(true); const response = await fetch(`/api/books/${bookId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "locked" }) }); const result = await response.json(); if (!response.ok) setError(result.error); else router.push(`/read/${bookId}`); setBusy(false);
  }

  async function approveSource(index: number) { if (!book) return; const sources = book.sources.map((source, sourceIndex) => sourceIndex === index ? { ...source, status: "approved" } : source); const response = await fetch(`/api/books/${bookId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sources }) }); const result = await response.json(); if (!response.ok) setError(result.error); else setBook(result.book); }
  async function fetchSources() { setBusy(true); const response = await fetch(`/api/books/${bookId}/fetch-sources`, { method: "POST" }); const result = await response.json(); if (!response.ok) setError(result.error); else setBook(result.book); setBusy(false); }

  if (!book) return <main className="min-h-screen bg-[#f7f5ef] p-8"><p>{error || "Loading your plan…"}</p></main>;
  return <main className="min-h-screen bg-[#f7f5ef] text-[#18221d] dark:bg-[#111612] dark:text-[#edf4ed]"><div className="mx-auto max-w-7xl px-6 py-8 lg:px-10"><header className="flex items-center justify-between border-b border-[#d9ded5] pb-5 dark:border-[#2a352c]"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b05b38]">Planning room</p><h1 className="mt-2 text-3xl font-semibold">{book.topic}</h1></div><button onClick={approveAndLock} disabled={busy} className="rounded-xl bg-[#1c5b43] px-5 py-3 font-semibold text-white disabled:opacity-50">Approve and lock</button></header>
    <button onClick={fetchSources} disabled={busy || !book.sources.some((source) => source.status === "approved")} className="mt-6 rounded-lg bg-[#edf3ed] px-3 py-2 text-sm font-semibold text-[#1c5b43] disabled:opacity-40">Fetch approved source pages</button><DocumentUpload bookId={bookId} />
    {error && <p className="mt-6 rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#a13d2b]">{error}</p>}
    <div className="mt-8 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]"><section className="rounded-3xl border border-[#d9ded5] bg-white/70 p-6 dark:border-[#2a352c] dark:bg-[#172019]"><div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Sources</h2><button onClick={generate} disabled={busy} className="rounded-lg border border-[#b9c7bc] px-3 py-2 text-sm font-semibold">{busy ? "Working…" : "Generate draft"}</button></div><p className="mt-2 text-sm leading-6 text-[#66736b]">Only approved sources can ground lessons. Review every URL before locking.</p><div className="mt-6 space-y-3">{book.sources.length === 0 && <p className="rounded-xl border border-dashed border-[#b9c7bc] p-4 text-sm text-[#66736b]">No sources yet. Generate a draft or add official documentation in the next iteration.</p>}{book.sources.map((source, index) => <div key={source._id ?? source.url} className="rounded-xl border border-[#d9ded5] p-4 dark:border-[#2a352c]"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{source.title}</p><a href={source.url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-sm text-[#1c5b43] underline">{source.url}</a>{source.version && <p className="mt-1 text-xs text-[#66736b]">Version: {source.version}</p>}</div>{source.status === "approved" ? <span className="rounded-full bg-[#e0f0e4] px-2 py-1 text-xs font-semibold text-[#1c5b43]">Approved</span> : <button onClick={() => approveSource(index)} className="rounded-lg bg-[#edf3ed] px-3 py-2 text-xs font-semibold text-[#1c5b43]">Approve</button>}</div></div>)}</div></section>
    <section className="rounded-3xl border border-[#d9ded5] bg-white/70 p-6 dark:border-[#2a352c] dark:bg-[#172019]"><h2 className="text-xl font-semibold">Contents</h2><p className="mt-2 text-sm leading-6 text-[#66736b]">Check prerequisites, outcomes, and gaps. Editing and change warnings will be added before locking is enabled.</p><div className="mt-6 space-y-6">{book.contents.length === 0 && <p className="rounded-xl border border-dashed border-[#b9c7bc] p-6 text-sm text-[#66736b]">Your draft contents will appear here.</p>}{book.contents.map((part) => <div key={part.order}><p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#b05b38]">Part {part.order + 1}</p><h3 className="mt-1 text-2xl font-semibold">{part.title}</h3><div className="mt-4 space-y-3">{part.chapters.map((chapter) => <article key={chapter.order} className="rounded-2xl border border-[#d9ded5] p-4 dark:border-[#2a352c]"><h4 className="font-semibold">Chapter {chapter.order + 1}: {chapter.title}</h4><p className="mt-1 text-sm text-[#66736b]">Outcome: {chapter.outcome}</p><ul className="mt-3 space-y-2 text-sm">{chapter.subtopics.map((subtopic) => <li key={subtopic.order} className="flex gap-2"><span className="text-[#b05b38]">•</span><span>{subtopic.title}<span className="ml-2 text-[#7a877e]">— {subtopic.outcome}</span></span></li>)}</ul></article>)}</div></div>)}</div></section></div></div></main>;
}

export default function PlanningPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#f7f5ef] p-8">Loading planning room…</main>}><PlanningContent /></Suspense>;
}
