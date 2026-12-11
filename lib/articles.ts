import path from "node:path";

import {
  createContentCatalog,
  createFilesystemAdapter,
  slugifyTag,
  toIsoDateString,
} from "./content-catalog.ts";

export { slugifyTag };

const articlesDirectory = path.join(process.cwd(), "content/articles");

const EXCLUDED_DIRECTORIES = new Set(["_article_pipeline", "__pycache__"]);

const EXCLUDED_FILES = new Set([
  "README.md",
  "README.mdx",
  "article_surgeon_progress_tree.md",
]);

const NOISE_TAGS = new Set(["search", "ai_mode", "ai mode", "aimode"]);

export type ArticleSummary = {
  slug: string;
  segments: string[];
  title: string;
  date: string;
  rawDate: string;
  topic: string | null;
  tags: string[];
};

export type Article = ArticleSummary & {
  content: string;
};

function stripExtension(fileName: string) {
  return fileName.replace(/\.mdx?$/, "");
}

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
  const setext = content.match(/^(.+)\n=+\s*$/m)?.[1]?.trim();
  return setext || undefined;
}

function isoDateFrom(value: string) {
  return value.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
}

function normalizeTags(tags: unknown) {
  if (!Array.isArray(tags)) return [];
  return tags.filter((tag): tag is string => typeof tag === "string");
}

const articlesCatalog = createContentCatalog<Article, ArticleSummary>({
  adapter: createFilesystemAdapter(articlesDirectory, {
    excludedDirectories: EXCLUDED_DIRECTORIES,
    excludedFiles: EXCLUDED_FILES,
  }),
  parse(slug, { data, content }) {
    const segments = slug.split("/");
    const fileName = segments.at(-1) ?? slug;
    const folderSegments = segments.slice(0, -1);
    const topic = folderSegments.length
      ? humanizeSegment(folderSegments.join(" "))
      : null;

    const title = String(
      data.title ?? firstMarkdownHeading(content) ?? titleFromSlug(slug),
    );
    const rawDate =
      data.date instanceof Date
        ? toIsoDateString(data.date)
        : String(data.date ?? fileName.slice(0, 16));
    const tags = Array.from(
      new Set(
        normalizeTags(data.tags)
          .map((tag) => tag.trim())
          .filter((tag) => tag && !NOISE_TAGS.has(tag.toLowerCase())),
      ),
    );

    return {
      slug,
      segments,
      title,
      date: toIsoDateString(data.date) || isoDateFrom(rawDate) || isoDateFrom(fileName),
      rawDate,
      topic,
      tags,
      content: content.trim(),
    };
  },
  toSummary(article) {
    return {
      slug: article.slug,
      segments: article.segments,
      title: article.title,
      date: article.date,
      rawDate: article.rawDate,
      topic: article.topic,
      tags: article.tags,
    };
  },
  compare(a, b) {
    const byDate = b.date.localeCompare(a.date);
    return byDate !== 0 ? byDate : a.title.localeCompare(b.title);
  },
  getTags(article) {
    return article.tags;
  },
});

export function getArticleSlugs(): string[] {
  return articlesCatalog.listSlugs();
}

export function getAllArticles(): ArticleSummary[] {
  return articlesCatalog.listSummaries();
}

export function getArticleCount(): number {
  return articlesCatalog.count();
}

export function getAllTags(): { tag: string; slug: string; count: number }[] {
  return articlesCatalog.getTags();
}

export function getTagSectionBySlug(tagSlug: string): {
  tag: string;
  slug: string;
  articles: ArticleSummary[];
} | null {
  const section = articlesCatalog.getTagSection(tagSlug);
  if (!section) return null;
  return {
    tag: section.tag,
    slug: section.slug,
    articles: section.items,
  };
}

export function getArticle(slug: string): Article | null {
  return articlesCatalog.get(slug);
}

export function getArticleBySegments(segments: string[]): Article | null {
  return articlesCatalog.getBySegments(segments);
}

export function getArticleNeighbors(slug: string): {
  previous: ArticleSummary | null;
  next: ArticleSummary | null;
} {
  return articlesCatalog.getNeighbors(slug, "descending");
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
