"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, Library, Plus, Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

type Book = { _id: string; topic: string; level: string; goal: string; status: string; contents: { chapters: { subtopics: unknown[] }[] }[] };
const levels = ["New to this", "Some experience", "Advanced"];
const styles = ["Book-like and intuitive", "Project-first", "Reference and concise"];

function lessonCount(book: Book) { return book.contents?.reduce((total, part) => total + part.chapters.reduce((count, chapter) => count + chapter.subtopics.length, 0), 0) ?? 0; }

export default function Home() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState(levels[0]);
  const [goal, setGoal] = useState("");
  const [context, setContext] = useState("");
  const [style, setStyle] = useState(styles[0]);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { void fetch("/api/books").then((response) => response.json()).then((result) => setBooks(result.books ?? [])); }, []);

  async function createBook(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/books", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, level, goal, context, style }) });
      const result = await response.json();
      if (!response.ok) setError(result.error ?? "Unable to create the book."); else router.push(`/planning/${result.book._id}`);
    } catch { setError("Network error. Please try again."); } finally { setBusy(false); }
  }

  const visibleBooks = books.filter((book) => book.topic.toLowerCase().includes(query.toLowerCase()));
  return <main className="workspace-shell">
    <aside className="app-sidebar"><Link href="/" className="brand"><span className="brand-mark">A</span><span>Astegon</span></Link><nav className="sidebar-nav"><Link className="active" href="/"><Library size={17} /> Library</Link></nav><div className="sidebar-note"><Sparkles size={16} /><p><strong>Quality first</strong><br />Every outline is checked against trusted sources before it becomes a lesson.</p></div><p className="sidebar-footer">Your private learning workspace</p></aside>
    <section className="workspace-main"><header className="workspace-header"><div><p className="eyebrow">Knowledge workspace</p><h1>Your library</h1><p className="muted">Books, plans, and source-grounded notes in one calm place.</p></div><button className="button-primary" onClick={() => setShowForm(true)}><Plus size={17} /> New book</button></header>
      <div className="library-toolbar"><div className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your books" /></div><span className="library-count">{visibleBooks.length} {visibleBooks.length === 1 ? "book" : "books"}</span></div>
      {visibleBooks.length > 0 ? <div className="book-grid">{visibleBooks.map((book) => <Link href={book.status === "locked" ? `/read/${book._id}` : `/planning/${book._id}`} className="book-card" key={book._id}><div className="book-card-top"><span className={`status-pill ${book.status === "locked" ? "complete" : "draft"}`}>{book.status === "locked" ? "In progress" : "Planning"}</span><ChevronRight size={18} /></div><h2>{book.topic}</h2><p>{book.goal}</p><div className="book-card-meta"><span>{book.level}</span><span>{lessonCount(book)} lessons mapped</span></div><div className="progress-track"><span style={{ width: book.status === "locked" ? "18%" : "4%" }} /></div></Link>)}</div> : <div className="empty-library"><div className="empty-icon"><BookOpen size={24} /></div><h2>Build your first learning book</h2><p>Start with a topic and Astegon will research trusted references, design a deep curriculum, and organize it into a readable book.</p><button className="button-secondary" onClick={() => setShowForm(true)}><Plus size={17} /> Create a book</button></div>}
    </section>
    {showForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><form onSubmit={createBook} className="new-book-modal"><div className="modal-heading"><div><p className="eyebrow">New learning book</p><h2>What do you want to understand?</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}>×</button></div><label>Topic<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. distributed systems" required /></label><div className="form-row"><label>Level<select value={level} onChange={(event) => setLevel(event.target.value)}>{levels.map((item) => <option key={item}>{item}</option>)}</select></label><label>Style<select value={style} onChange={(event) => setStyle(event.target.value)}>{styles.map((item) => <option key={item}>{item}</option>)}</select></label></div><label>What should you be able to do?<textarea value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="Your practical outcome" required /></label><label>What context should Astegon use? <span className="field-hint">Optional</span><textarea value={context} onChange={(event) => setContext(event.target.value)} placeholder="Paste a syllabus, project requirements, trusted links, or what you already know…" /></label>{error && <p className="form-error">{error}</p>}<button className="button-primary full" disabled={busy}>{busy ? "Preparing…" : "Build learning plan"}</button><p className="modal-footnote">Your context helps shape the path. Documents and shared sources can be added later.</p></form></div>}
  </main>;
}
