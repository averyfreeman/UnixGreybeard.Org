import fs from "node:fs";
import path from "node:path";

const articlesDirectory = path.join(process.cwd(), "content/articles");

/** Directories that hold pipeline/tooling artifacts rather than publishable articles. */
const EXCLUDED_DIRECTORIES = new Set(["_article_pipeline", "__pycache__"]);

/** Individual files that live beside articles but are not articles. */
const EXCLUDED_FILES = new Set([
  "README.md",
  "README.mdx",
  "article_surgeon_progress_tree.md",
]);

/** Frontmatter tags that carry no editorial meaning. */
const NOISE_TAGS = new Set(["search", "ai_mode", "ai mode", "aimode"]);

/** Describes the `ArticleSummary` data contract. */
export type ArticleSummary = {
  /** Path-based slug, e.g. `ai_computing/2026-06-14_05_20_are_any_pcs`. */
  slug: string;
  /** Slug split into route segments for `[...slug]`. */
  segments: string[];
  title: string;
  /** ISO date (`YYYY-MM-DD`) when derivable, otherwise an empty string. */
  date: string;
  /** Original raw date string from frontmatter or filename. */
  rawDate: string;
  /** Human readable folder name, or `null` for root-level articles. */
  topic: string | null;
  tags: string[];
};

/** Describes the `Article` data contract. */
export type Article = ArticleSummary & {
  content: string;
};

function isMarkdown(fileName: string) {
  return fileName.endsWith(".md") || fileName.endsWith(".mdx");
}

function isExcludedFile(fileName: string) {
  return EXCLUDED_FILES.has(fileName);
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.mdx?$/, "");
}

/** Turn `ai_computing` / `audio-equipment` into `AI Computing` / `Audio Equipment`. */
function humanizeSegment(segment: string) {
  return segment
    .split(/[_\-\s]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower === "ai") return "AI";
      if (lower === "api") return "API";
      if (lower === "cli") return "CLI";
      if (lower === "os") return "OS";
      if (lower === "sql") return "SQL";
      if (lower === "http") return "HTTP";
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function titleFromSlug(slug: string) {
  const fileName = slug.split("/").pop() ?? slug;
  const withoutSplitMarker = fileName.replace(/__split_\d+_/, " — ");
  return withoutSplitMarker
    .replace(/^\d{4}-\d{2}-\d{2}_\d{2}_\d{2}_/, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function firstMarkdownHeading(content: string) {
  const atx = content.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (atx) return atx;
  // Setext heading: a line of text followed by a run of `=` characters.
  const setext = content.match(/^(.+)\n=+\s*$/m)?.[1]?.trim();
  return setext || undefined;
}

/** Extract `YYYY-MM-DD` from `2026-06-14_05_20` style strings. */
function isoDateFrom(value: string) {
  return value.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
}

function normalizeTags(tags: unknown) {
  if (!Array.isArray(tags)) return [];
  return tags.filter((tag): tag is string => typeof tag === "string");
}

function cleanFrontmatterValue(value: string) {
  const trimmed = value.trim();
  const unquoted =
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
      ? trimmed.slice(1, -1)
      : trimmed;

  return unquoted.replace(/\\"/g, '"').replace(/\\'/g, "'");
}

function parseArticleFrontmatter(raw: string) {
  if (!raw.startsWith("---\n")) {
    return { data: {}, content: raw };
  }

  const end = raw.indexOf("\n---", 4);
  if (end === -1) {
    return { data: {}, content: raw };
  }

  const frontmatter = raw.slice(4, end);
  const content = raw.slice(end + 4);
  const data: { title?: string; date?: string; tags?: string[] } = {};
  const lines = frontmatter.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const match = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!match) continue;

    const key = match[1].toLowerCase();
    const value = match[2];

    if (key === "title") data.title = cleanFrontmatterValue(value);
    if (key === "date") data.date = cleanFrontmatterValue(value);
    if (key === "tags") {
      const inlineList = value.trim();
      if (inlineList.startsWith("[") && inlineList.endsWith("]")) {
        data.tags = inlineList
          .slice(1, -1)
          .split(",")
          .map(cleanFrontmatterValue)
          .filter(Boolean);
        continue;
      }

      if (inlineList) {
        data.tags = inlineList
          .split(",")
          .map(cleanFrontmatterValue)
          .filter(Boolean);
        continue;
      }

      const tags: string[] = [];
      for (let tagIndex = index + 1; tagIndex < lines.length; tagIndex += 1) {
        const tagMatch = lines[tagIndex].match(/^\s*-\s*(.+)$/);
        if (!tagMatch) break;
        tags.push(cleanFrontmatterValue(tagMatch[1]));
        index = tagIndex;
      }
      data.tags = tags;
    }
  }

  return { data, content };
}

/**
 * Recursively collect publishable markdown files, returning slugs relative to
 * `content/articles` with POSIX separators.
 */
function collectSlugs(directory: string, prefix = ""): string[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(directory, { withFileTypes: true });
  } catch {
    return [];
  }

  const slugs: string[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    if (entry.isDirectory()) {
      if (EXCLUDED_DIRECTORIES.has(entry.name)) continue;
      slugs.push(
        ...collectSlugs(
          path.join(directory, entry.name),
          prefix ? `${prefix}/${entry.name}` : entry.name,
        ),
      );
      continue;
    }

    if (!entry.isFile()) continue;
    if (!isMarkdown(entry.name)) continue;
    if (isExcludedFile(entry.name)) continue;

    const base = stripExtension(entry.name);
    slugs.push(prefix ? `${prefix}/${base}` : base);
  }

  return slugs;
}

function resolveArticlePath(slug: string) {
  for (const extension of [".md", ".mdx"]) {
    const candidate = path.join(articlesDirectory, `${slug}${extension}`);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

/** Guard against `..` traversal in user-supplied route segments. */
function isSafeSlug(slug: string) {
  if (!slug) return false;
  const segments = slug.split("/");
  if (
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return false;
  }
  if (segments.some((segment) => EXCLUDED_DIRECTORIES.has(segment)))
    return false;
  const fileName = segments.at(-1) ?? "";
  return !isExcludedFile(`${fileName}.md`) && !isExcludedFile(`${fileName}.mdx`);
}

function readArticleBySlug(slug: string): Article | null {
  const filePath = resolveArticlePath(slug);
  if (!filePath) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = parseArticleFrontmatter(raw);
  const segments = slug.split("/");
  const fileName = segments.at(-1) ?? slug;
  const folderSegments = segments.slice(0, -1);
  const topic = folderSegments.length
    ? humanizeSegment(folderSegments.join(" "))
    : null;

  const title = String(
    parsed.data.title ??
      firstMarkdownHeading(parsed.content) ??
      titleFromSlug(slug),
  );
  const rawDate = String(parsed.data.date ?? fileName.slice(0, 16));

  const frontmatterTags = normalizeTags(parsed.data.tags)
    .map((tag) => tag.trim())
    .filter((tag) => tag && !NOISE_TAGS.has(tag.toLowerCase()));

  const tags = Array.from(new Set(frontmatterTags));

  return {
    slug,
    segments,
    title,
    date: isoDateFrom(rawDate) || isoDateFrom(fileName),
    rawDate,
    topic,
    tags,
    content: parsed.content.trim(),
  };
}

/** Handles the `getArticleSlugs` operation. */
export function getArticleSlugs(): string[] {
  return collectSlugs(articlesDirectory).sort();
}

/** Handles the `getAllArticles` operation. */
export function getAllArticles(): ArticleSummary[] {
  return getArticleSlugs()
    .map(readArticleBySlug)
    .filter((article): article is Article => article !== null)
    .map((article) => ({
      slug: article.slug,
      segments: article.segments,
      title: article.title,
      date: article.date,
      rawDate: article.rawDate,
      topic: article.topic,
      tags: article.tags,
    }))
    .sort((a, b) => {
      const byDate = b.date.localeCompare(a.date);
      return byDate !== 0 ? byDate : a.title.localeCompare(b.title);
    });
}

/** Handles the `getArticleCount` operation. */
export function getArticleCount(): number {
  return getArticleSlugs().length;
}

/** All distinct tags with the number of articles carrying each one. */
export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();

  for (const article of getAllArticles()) {
    for (const tag of article.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** Handles the `getArticle` operation. */
export function getArticle(slug: string): Article | null {
  if (!isSafeSlug(slug)) return null;
  return readArticleBySlug(slug);
}

/** Handles the `getArticleBySegments` operation. */
export function getArticleBySegments(segments: string[]): Article | null {
  return getArticle(segments.join("/"));
}

/** Handles the `getArticleNeighbors` operation. */
export function getArticleNeighbors(slug: string): {
  previous: ArticleSummary | null;
  next: ArticleSummary | null;
} {
  const articles = getAllArticles();
  const index = articles.findIndex((article) => article.slug === slug);

  if (index === -1) return { previous: null, next: null };

  return {
    previous: articles[index + 1] ?? null,
    next: articles[index - 1] ?? null,
  };
}

function encodeResourcePath(resourcePath: string) {
  return resourcePath
    .split("/")
    .map((segment) => {
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    })
    .join("/");
}

/** Resolve article-relative Markdown links without exposing arbitrary files. */
export function resolveArticleResourceUrl(articleSlug: string, url: string) {
  if (
    !url ||
    url.startsWith("#") ||
    url.startsWith("/") ||
    url.startsWith("//") ||
    /^[a-z][a-z\d+.-]*:/i.test(url)
  ) {
    return url;
  }

  const suffixIndex = url.search(/[?#]/);
  const target = suffixIndex === -1 ? url : url.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? "" : url.slice(suffixIndex);
  const articleDirectory = path.posix.dirname(articleSlug);
  const normalized = path.posix.normalize(
    path.posix.join(articleDirectory === "." ? "" : articleDirectory, target),
  );

  if (normalized === ".." || normalized.startsWith("../")) return url;

  if (/\.mdx?$/i.test(normalized)) {
    const linkedSlug = stripExtension(normalized);
    return "/articles/" + encodeResourcePath(linkedSlug) + suffix;
  }

  return "/article-assets/" + encodeResourcePath(normalized) + suffix;
}
