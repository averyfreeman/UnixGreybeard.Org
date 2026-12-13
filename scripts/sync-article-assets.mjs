// Copies supported article attachments into public/article-assets for the static site.
// Run pnpm build to copy them as part of the build, or pnpm prebuild to copy them on their own.
// Run either command from the project root.

import { cp, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const ARTICLE_ROOT = path.resolve(process.cwd(), "content/articles");
const OUTPUT_ROOT = path.resolve(process.cwd(), "public/article-assets");
const EXCLUDED_DIRS = new Set([
  ".git",
  "_article_pipeline",
  "__pycache__",
  "raw-takeout",
]);
const ALLOWED_EXTENSIONS = new Set([
  ".avif",
  ".csv",
  ".gif",
  ".jpeg",
  ".jpg",
  ".json",
  ".mp3",
  ".mp4",
  ".pdf",
  ".png",
  ".svg",
  ".txt",
  ".webm",
  ".webp",
]);

async function syncDirectory(dir, relPrefix = "") {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return 0;
  }

  let copied = 0;
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const srcPath = path.join(dir, entry.name);
    const relPath = relPrefix ? path.join(relPrefix, entry.name) : entry.name;

    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      copied += await syncDirectory(srcPath, relPath);
      continue;
    }

    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) continue;

    const destPath = path.join(OUTPUT_ROOT, relPath);
    await mkdir(path.dirname(destPath), { recursive: true });
    await cp(srcPath, destPath);
    copied += 1;
  }
  return copied;
}

const count = await syncDirectory(ARTICLE_ROOT);
console.log(`Synced ${count} static article asset(s) to public/article-assets.`);
