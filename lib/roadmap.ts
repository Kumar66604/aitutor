const aliases: Record<string, string> = {
  "javascript development": "javascript", "js": "javascript", "typescript development": "typescript", "ts": "typescript",
  "react development": "react", "reactjs": "react", "nodejs": "nodejs", "node.js": "nodejs", "system design": "system-design",
  "backend development": "backend", "frontend development": "frontend", "full stack development": "full-stack", "data structures": "datastructures-algorithms",
};

function slugify(topic: string) {
  const normalized = topic.trim().toLowerCase();
  return aliases[normalized] ?? normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Resolve the canonical roadmap.sh page before AI creates or enriches an outline. */
export async function findRoadmap(topic: string) {
  const slug = slugify(topic);
  if (!slug) return null;
  const url = `https://roadmap.sh/${slug}`;
  try {
    const response = await fetch(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(2500), headers: { "User-Agent": "AstegonTutor/1.0" } });
    if (!response.ok) return null;
    return { title: `${topic} roadmap · roadmap.sh`, url, version: "community-maintained" };
  } catch {
    return null;
  }
}
