#!/usr/bin/env bun
/**
 * Build the TypedMark specification website into dist/.
 *
 * The website renders the ACTUAL specification sources at the repository root
 * (plus schema/docs/schema-boundary.md) — no spec content is duplicated here.
 * It also copies the schema/ tree into the published site so the JSON Schema
 * $id URLs resolve.
 *
 * Usage: bun docs/build.ts  (or: bun run build-site)
 */

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { marked } from "marked";
import { renderMovedRuleLinks, rewritePageLinks } from "./links";
import ruleRegistry from "../scripts/rule-registry.json";

const ROOT = join(import.meta.dir, "..");
const DIST = join(ROOT, "dist");

interface Page {
  file: string;
  out: string;
  nav: string;
  section: string;
}

const PAGES: Page[] = [
  { file: "index.md", out: "index.html", nav: "Overview", section: "Specification" },
  { file: "manifesto.md", out: "manifesto.html", nav: "Manifesto", section: "Specification" },
  { file: "getting-started.md", out: "getting-started.html", nav: "Getting Started", section: "Specification" },
  { file: "foundations.md", out: "foundations.html", nav: "Foundations", section: "Specification" },
  { file: "extensions.md", out: "extensions.html", nav: "Extensions and Capabilities", section: "Specification" },
  { file: "collection-model.md", out: "collection-model.html", nav: "Collection Model", section: "Specification" },
  { file: "note-type-schemas.md", out: "note-type-schemas.html", nav: "Note Type Schemas", section: "Specification" },
  { file: "field-definition-reference.md", out: "field-definition-reference.html", nav: "Field Definition Reference", section: "Specification" },
  { file: "field-conversions.md", out: "field-conversions.html", nav: "Field Conversions", section: "Shared Contracts" },
  { file: "note-retyping.md", out: "note-retyping.html", nav: "Note Re-typing", section: "Shared Contracts" },
  { file: "edits-and-renames.md", out: "edits-and-renames.html", nav: "Edits and Renames", section: "Shared Contracts" },
  { file: "effective-schema.md", out: "effective-schema.html", nav: "Effective Schema Export", section: "Shared Contracts" },
  { file: "managed-notes-and-properties.md", out: "managed-notes-and-properties.html", nav: "Managed Notes and Properties", section: "Specification" },
  { file: "note-links.md", out: "note-links.html", nav: "Note Links", section: "Specification" },
  {
    file: "relationships-headings-and-templates.md",
    out: "relationships-headings-and-templates.html",
    nav: "Relationships, Headings, Templates, and Content Expansion",
    section: "Specification",
  },
  { file: "schema-reuse.md", out: "schema-reuse.html", nav: "Schema Reuse", section: "Reuse" },
  { file: "property-sets.md", out: "property-sets.html", nav: "Property Sets", section: "Reuse" },
  { file: "queries.md", out: "queries.html", nav: "Portable Queries", section: "Optional Contracts" },
  { file: "items.md", out: "items.html", nav: "Task Items", section: "Optional Contracts" },
  { file: "archive-markers.md", out: "archive-markers.html", nav: "Archive Markers", section: "Optional Contracts" },
  { file: "translations.md", out: "translations.html", nav: "Translations", section: "Optional Contracts" },
  { file: "datasets-and-views.md", out: "datasets-and-views.html", nav: "Datasets and Views", section: "Optional Contracts" },
  { file: "expressions.md", out: "expressions.html", nav: "Expressions", section: "Optional Contracts" },
  { file: "authoring.md", out: "authoring.html", nav: "Authoring", section: "Optional Contracts" },
  { file: "template-tracking.md", out: "template-tracking.html", nav: "Template Tracking", section: "Optional Contracts" },
  { file: "content-expansion.md", out: "content-expansion.html", nav: "Content Expansion", section: "Optional Contracts" },
  { file: "automation-artifacts.md", out: "automation-artifacts.html", nav: "Automation Artifacts", section: "Optional Contracts" },
  { file: "automation-runtime.md", out: "automation-runtime.html", nav: "Automation Runtime", section: "Optional Contracts" },
  { file: "automation-reports.md", out: "automation-reports.html", nav: "Automation Interchange", section: "Optional Contracts" },
  { file: "systems-composition-evolution.md", out: "systems-composition-evolution.html", nav: "Systems and Composition", section: "Optional Contracts" },
  { file: "migration-effects.md", out: "migration-effects.html", nav: "Migration Effects", section: "Optional Contracts" },
  { file: "marketplace-catalog.md", out: "marketplace-catalog.html", nav: "Marketplace Catalog", section: "Companion Contracts" },
  { file: "conformance-and-roadmap.md", out: "conformance-and-roadmap.html", nav: "Conformance and Roadmap", section: "Specification" },
  { file: "quick-reference.md", out: "quick-reference.html", nav: "Quick Reference", section: "Specification" },
  { file: "schema/docs/schema-boundary.md", out: "schema-boundary.html", nav: "Schema Boundary", section: "Resources" },
  { file: "schema/docs/conformance-runner.md", out: "conformance-runner.html", nav: "Semantic Runner", section: "Resources" },
  { file: "schema/docs/migration-0.5.md", out: "migration-0.5.html", nav: "0.5 Migration", section: "Resources" },
  { file: "schema/docs/migration-0.4.md", out: "migration-0.4.html", nav: "0.4 Migration", section: "Resources" },
  { file: "schema/docs/migration-0.3.md", out: "migration-0.3.html", nav: "0.3 Migration", section: "Resources" },
  { file: "schema/docs/migration-0.2.md", out: "migration-0.2.html", nav: "0.2 Migration", section: "Resources" },
  { file: "schema/docs/migration-0.1.md", out: "migration-0.1.html", nav: "0.1 Migration", section: "Resources" },
];

const REPO_URL = "https://github.com/DeveloPassion/TypedMarkSpecification";

const RELATED = [
  { label: "TypedMark (tooling)", url: "https://github.com/DeveloPassion/TypedMark" },
  { label: "TypedMarkExample", url: "https://github.com/DeveloPassion/TypedMarkExample" },
  { label: "Systems Marketplace", url: "https://github.com/DeveloPassion/TypedMarkSystemsMarketplace" },
];

function stripFrontmatter(text: string): { body: string; title: string | null; audience: string | null } {
  const lines = text.split(/\r\n?|\n/);
  if (lines[0] !== "---") return { body: text, title: null, audience: null };
  const end = lines.findIndex((l, i) => i > 0 && (l === "---" || l === "..."));
  if (end === -1) return { body: text, title: null, audience: null };
  const head = lines.slice(1, end).join("\n");
  const title = /^title:\s*(.+)$/m.exec(head)?.[1]?.trim() ?? null;
  const audience = /^audience:\s*(.+)$/m.exec(head)?.[1]?.trim() ?? null;
  return { body: lines.slice(end + 1).join("\n"), title, audience };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

interface TocEntry {
  depth: number;
  text: string;
  id: string;
}

function renderPage(markdown: string, sourceFile: string): { html: string; toc: TocEntry[] } {
  let html = marked.parse(markdown, { async: false }) as string;

  // Rewrite internal links between spec pages: foo.md(#anchor) -> foo.html(#anchor)
  html = rewritePageLinks(html, sourceFile, PAGES);

  // Add ids to h2/h3 headings and collect the table of contents.
  const toc: TocEntry[] = [];
  const seen = new Map<string, number>();
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, depth: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "");
    let id = slugify(text);
    const count = seen.get(id) ?? 0;
    seen.set(id, count + 1);
    if (count > 0) id = `${id}-${count}`;
    toc.push({ depth: Number(depth), text, id });
    return `<h${depth} id="${id}">${inner}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${depth}>`;
  });

  // Turn rule identifiers into anchored, linkable chips.
  html = html.replace(/<li><code>([A-Z]{2,3}-\d+)<\/code>/g, '<li id="$1"><a class="rule-id" href="#$1">$1</a>');

  html += renderMovedRuleLinks(sourceFile, PAGES, ruleRegistry);
  return { html, toc };
}

function navHtml(current: Page): string {
  const sections = [...new Set(PAGES.map((p) => p.section))];
  let out = "";
  for (const section of sections) {
    out += `<p class="nav-section">${section}</p><ul>`;
    for (const page of PAGES.filter((p) => p.section === section)) {
      const active = page.out === current.out ? ' class="active"' : "";
      out += `<li${active}><a href="${page.out}">${page.nav}</a></li>`;
    }
    out += "</ul>";
  }
  out += `<p class="nav-section">Links</p><ul>`;
  out += `<li><a href="${REPO_URL}">GitHub</a></li>`;
  out += `<li><a href="schema/json-schema/typedmark.schema.json">JSON Schemas</a></li>`;
  for (const r of RELATED) out += `<li><a href="${r.url}">${r.label}</a></li>`;
  out += "</ul>";
  return out;
}

function tocHtml(toc: TocEntry[]): string {
  if (toc.length === 0) return "";
  let out = '<nav class="toc" aria-label="On this page"><p>On this page</p><ul>';
  for (const entry of toc) {
    out += `<li class="d${entry.depth}"><a href="#${entry.id}">${entry.text}</a></li>`;
  }
  return out + "</ul></nav>";
}

function validateInternalLinks(): void {
  const htmlByPath = new Map<string, string>();

  for (const page of PAGES) {
    htmlByPath.set(page.out, readFileSync(join(DIST, page.out), "utf8"));
  }

  for (const page of PAGES) {
    const html = htmlByPath.get(page.out)!;
    for (const match of html.matchAll(/href="([^"]+)"/g)) {
      const href = match[1]!;
      if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue;

      const [targetPart, fragment] = href.split("#", 2);
      const target = (targetPart || page.out).split("?", 1)[0]!;
      const targetPath = resolve(DIST, target);
      const relativeTarget = relative(DIST, targetPath);
      if (relativeTarget.startsWith("..") || isAbsolute(relativeTarget)) {
        throw new Error(`${page.out}: internal link escapes the built site: ${href}`);
      }
      if (!existsSync(targetPath)) {
        throw new Error(`${page.out}: internal link target does not exist: ${href}`);
      }

      if (!fragment || !target.endsWith(".html")) continue;
      const targetHtml = htmlByPath.get(target) ?? readFileSync(targetPath, "utf8");
      if (!targetHtml.includes(`id="${fragment}"`)) {
        throw new Error(`${page.out}: internal link anchor does not exist: ${href}`);
      }
    }
  }
}

const AUDIENCE_LABELS: Record<string, string> = {
  essentials: "Essentials",
  advanced: "Advanced",
  "tool-authors": "Tool authors",
};

function shell(page: Page, title: string, content: string, toc: TocEntry[], audience: string | null): string {
  const badge = audience && AUDIENCE_LABELS[audience] ? `<span class="badge badge-${audience}">${AUDIENCE_LABELS[audience]}</span>` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — TypedMark</title>
<meta name="description" content="TypedMark is an open specification for typed Markdown note systems.">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<header class="topbar">
<button id="menu" aria-label="Toggle navigation">☰</button>
<a class="brand" href="index.html">TypedMark</a>
<span class="tagline">Typed Markdown note systems</span>
<input id="search" type="search" placeholder="Search headings…" autocomplete="off">
<div id="search-results" hidden></div>
</header>
<div class="layout">
<nav class="sidebar" id="sidebar" aria-label="Specification">${navHtml(page)}</nav>
<main class="content">
<article>${badge}${content}</article>
<footer>Rendered from <a href="${REPO_URL}/blob/main/${page.file}"><code>${page.file}</code></a> — the Markdown sources are the specification.</footer>
</main>
<aside class="rail">${tocHtml(toc)}</aside>
</div>
<script src="site.js"></script>
</body>
</html>
`;
}

// Build
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const searchIndex: Array<{ page: string; heading: string | null; url: string }> = [];

for (const page of PAGES) {
  const raw = readFileSync(join(ROOT, page.file), "utf8");
  const { body, title, audience } = stripFrontmatter(raw);
  const { html, toc } = renderPage(body, page.file);
  const pageTitle = title ?? page.nav;
  writeFileSync(join(DIST, page.out), shell(page, pageTitle, html, toc, audience));
  searchIndex.push({ page: pageTitle, heading: null, url: page.out });
  for (const entry of toc) {
    searchIndex.push({ page: pageTitle, heading: entry.text, url: `${page.out}#${entry.id}` });
  }
  console.log(`rendered ${page.file} -> ${page.out}`);
}

writeFileSync(join(DIST, "search-index.json"), JSON.stringify(searchIndex));
cpSync(join(import.meta.dir, "styles.css"), join(DIST, "styles.css"));
cpSync(join(import.meta.dir, "site.js"), join(DIST, "site.js"));
cpSync(join(ROOT, "schema"), join(DIST, "schema"), { recursive: true });
writeFileSync(join(DIST, ".nojekyll"), "");
validateInternalLinks();
console.log(`built ${PAGES.length} pages into dist/`);
