# Astegon AI

Astegon is a single-user technical tutor built with Next.js App Router. It creates a learning book from a topic, lets you review official sources and a prerequisite-ordered contents plan, then teaches one subtopic at a time with persisted lessons and separate side notes.

## Stack

- Next.js 16.5.1, React 19.3.1, TypeScript 5, App Router, Tailwind CSS 4.3.3
- MongoDB with Mongoose 9.13.4
- Gemini through `@google/genai` 3.9.0
- `react-markdown` and Shiki-ready dependency set

The project intentionally uses the root-level `app/`, `lib/`, and `models/` directories; there is no `src/` directory.

## Setup

1. Use Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Set `MONGODB_URI` to a local MongoDB or MongoDB Atlas database.
4. Set `GEMINI_API_KEY`. `GEMINI_MODEL` is configurable and defaults to `gemini-3.5-flash-lite`.
5. Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Curriculum quality and retrieval behavior

- Astegon checks for an exact roadmap.sh topic reference, but roadmap.sh is optional context and never defines the curriculum size or scope.
- Curriculum quality is evaluated by coverage and distinct learning outcomes, not by a fixed number of pages or lessons. The audit checks foundations, core concepts, implementation, tooling, testing, security, reliability, production, projects, and assessment, skipping dimensions that do not apply.
- Curricula are learner-first: start with a useful milestone, use plain language, keep advanced material later, and avoid presenting exhaustive standards as beginner prerequisites.
- Gemini generates draft source URLs, which remain unapproved until the user approves each one.
- The fetch endpoint requests only approved URLs, stores extracted text, and records per-source HTTP/fetch failures.
- Lesson prompts include only successfully fetched source text. Claims without supporting excerpts are requested under **Unverified**.
- Each lesson requests prerequisites, detailed explanation, worked examples, guided practice, production considerations, common mistakes, recap, and checks.
- The server does not expose `GEMINI_API_KEY` to the browser.
- Generated lessons record the configured model and citations returned by Gemini.

## Validation

- `npm run lint` — passes with no errors.
- `npm run build` — passes with Next.js route generation and TypeScript checks.

## Current limitations

- Source title/version editing and manual source entry are not yet exposed in the planning UI; the API stores the fields and generated sources can be approved.
- Contents editing, reorder, targeted deepen, automated gap analysis, check-answer grading, and progress completion are not yet implemented.
- The side-note UI uses a text box for selected text; browser text-selection capture and mobile drawer/bottom-sheet behavior are not yet implemented.
- Code blocks are currently rendered by `react-markdown` without syntax highlighting.
- No live Gemini, MongoDB, or external documentation fetch was claimed or run during validation because credentials and services were not available in this workspace.
