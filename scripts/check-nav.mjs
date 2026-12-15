// Guard against navbar drift in the source pages.
//
// The build replaces every page's navbar with the canonical block in
// scripts/build/html.js, but unbuilt serving (node . over static/) uses the
// copies in each page, and those copies are how the icon links lost their
// aria-labels. This check fails if a top-level page's navbar is missing a
// canonical link or an icon link loses its accessible name.
//
//   node scripts/check-nav.mjs     (or: npm run check:nav)

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(import.meta.url), "../..");
const STATIC = path.join(ROOT, "static");

const REQUIRED_HREFS = ["/", "/g", "/a", "/-", "/s", "/chat", "/profile"];
const ICON_LABELS = { "/chat": "Chat", "/profile": "Profile" };

function anchorTags(navHtml) {
  return [...navHtml.matchAll(/<a\b[^>]*>/gi)].map((m) => m[0]);
}

function hrefOf(tag) {
  return tag.match(/href="([^"]+)"/)?.[1];
}

let failures = 0;
for (const entry of await readdir(STATIC)) {
  if (!entry.endsWith(".html")) continue;
  const html = await readFile(path.join(STATIC, entry), "utf8");
  const nav = html.match(/<nav>[\s\S]*?<\/nav>/)?.[0];
  if (!nav || !nav.includes('class="navbar"')) continue; // pages without the site nav

  const tags = anchorTags(nav);
  const byHref = new Map(tags.map((tag) => [hrefOf(tag), tag]));
  const problems = [];
  for (const href of REQUIRED_HREFS) {
    if (!byHref.has(href)) problems.push(`missing link to ${href}`);
  }
  for (const [href, label] of Object.entries(ICON_LABELS)) {
    const tag = byHref.get(href);
    if (tag && !tag.includes(`aria-label="${label}"`)) {
      problems.push(`${href} link has no aria-label="${label}"`);
    }
  }
  if (problems.length) {
    failures++;
    console.error(`FAIL ${entry}: ${problems.join("; ")}`);
  } else {
    console.log(`ok   ${entry}`);
  }
}

if (failures) {
  console.error(`\n${failures} page(s) with navbar drift.`);
  process.exit(1);
}
console.log("\nAll navbars carry the canonical links and labels.");
