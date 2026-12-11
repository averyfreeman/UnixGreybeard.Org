import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export interface ContentSourceAdapter {
  listSlugs(): string[];
  readRaw(slug: string): string | null;
}

export type FilesystemAdapterOptions = {
  excludedDirectories?: ReadonlySet<string>;
  excludedFiles?: ReadonlySet<string>;
};

export type ParsedMarkdownDocument = {
  data: Record<string, unknown>;
  content: string;
};

export type TagCount = {
  tag: string;
  slug: string;
  count: number;
};

export type ContentCatalog<TItem, TSummary> = {
  listSlugs(): string[];
  listSummaries(): TSummary[];
  count(): number;
  get(slug: string): TItem | null;
  getBySegments(segments: string[]): TItem | null;
  getNeighbors(
    slug: string,
    order?: "descending" | "ascending",
  ): { previous: TSummary | null; next: TSummary | null };
  getTags(): TagCount[];
  getTagSection(
    tagSlug: string,
  ): { tag: string; slug: string; items: TSummary[] } | null;
  invalidate(): void;
};

export function slugifyTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function toIsoDateString(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string") {
    return value.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
  }
  return "";
}

function isMarkdown(fileName: string) {
  return /\.mdx?$/i.test(fileName);
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.mdx?$/i, "");
}

export function isSafeContentSlug(
  slug: string,
  options: FilesystemAdapterOptions = {},
): boolean {
  if (!slug) return false;
  const segments = slug.split("/");
  if (segments.some((segment) => !segment || segment === "." || segment === "..")) {
    return false;
  }
  if (
    options.excludedDirectories &&
    segments.some((segment) => options.excludedDirectories!.has(segment))
  ) {
    return false;
  }
  if (options.excludedFiles) {
    const fileName = segments.at(-1) ?? "";
    if (
      options.excludedFiles.has(`${fileName}.md`) ||
      options.excludedFiles.has(`${fileName}.mdx`) ||
      options.excludedFiles.has(fileName)
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Parse YAML frontmatter with `gray-matter`, falling back to a permissive
 * line-based parser when pipeline-generated frontmatter contains unescaped colons.
 */
export function parseMarkdownDocument(raw: string): ParsedMarkdownDocument {
  try {
    const parsed = matter(raw);
    const normalizedData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(
      (parsed.data ?? {}) as Record<string, unknown>,
    )) {
      normalizedData[key.toLowerCase()] = value;
      // Preserve original casing as well for camelCase fields like updatedAt / readmeBaseUrl.
      if (key !== key.toLowerCase()) {
        normalizedData[key] = value;
      }
    }
    return {
      data: normalizedData,
      content: parsed.content,
    };
  } catch {
    if (!raw.startsWith("---\n")) {
      return { data: {}, content: raw };
    }
    const end = raw.indexOf("\n---", 4);
    if (end === -1) {
      return { data: {}, content: raw };
    }
    const header = raw.slice(4, end);
    const content = raw.slice(end + 4);
    const data: Record<string, unknown> = {};
    const lines = header.split(/\r?\n/);

    const clean = (value: string) => {
      const trimmed = value.trim();
      const unquoted =
        (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
        (trimmed.startsWith("'") && trimmed.endsWith("'"))
          ? trimmed.slice(1, -1)
          : trimmed;
      return unquoted.replace(/\\"/g, '"').replace(/\\'/g, "'");
    };

    for (let i = 0; i < lines.length; i += 1) {
      const match = lines[i].match(/^([A-Za-z_][A-Za-z0-9_-]*):\s*(.*)$/);
      if (!match) continue;
      const key = match[1].toLowerCase();
      const value = match[2].trim();
      if (key === "tags") {
        if (value.startsWith("[") && value.endsWith("]")) {
          data.tags = value
            .slice(1, -1)
            .split(",")
            .map(clean)
            .filter(Boolean);
        } else if (value) {
          data.tags = value.split(",").map(clean).filter(Boolean);
        } else {
          const tags: string[] = [];
          for (let j = i + 1; j < lines.length; j += 1) {
            const item = lines[j].match(/^\s*-\s*(.+)$/);
            if (!item) break;
            tags.push(clean(item[1]));
            i = j;
          }
          data.tags = tags;
        }
      } else {
        data[key] = clean(value);
      }
    }
    return { data, content };
  }
}

export function createFilesystemAdapter(
  rootDirectory: string,
  options: FilesystemAdapterOptions = {},
): ContentSourceAdapter {
  const excludedDirs = options.excludedDirectories ?? new Set<string>();
  const excludedFiles = options.excludedFiles ?? new Set<string>();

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
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (excludedDirs.has(entry.name)) continue;
        slugs.push(
          ...collectSlugs(
            fullPath,
            prefix ? `${prefix}/${entry.name}` : entry.name,
          ),
        );
        continue;
      }
      if (!entry.isFile() || !isMarkdown(entry.name)) continue;
      if (excludedFiles.has(entry.name)) continue;
      const base = stripExtension(entry.name);
      slugs.push(prefix ? `${prefix}/${base}` : base);
    }
    return slugs;
  }

  return {
    listSlugs() {
      return collectSlugs(rootDirectory).sort();
    },
    readRaw(slug: string) {
      if (!isSafeContentSlug(slug, options)) return null;
      for (const extension of [".md", ".mdx"]) {
        const candidate = path.join(
          /* turbopackIgnore: true */ rootDirectory,
          `${slug}${extension}`,
        );
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return fs.readFileSync(candidate, "utf8");
        }
      }
      return null;
    },
  };
}

export function createMemoryAdapter(
  entries: Record<string, string>,
): ContentSourceAdapter {
  const normalized = new Map<string, string>(
    Object.entries(entries).map(([slug, raw]) => [
      stripExtension(slug),
      raw,
    ]),
  );

  return {
    listSlugs() {
      return [...normalized.keys()].sort();
    },
    readRaw(slug: string) {
      if (!isSafeContentSlug(slug)) return null;
      return normalized.get(slug) ?? null;
    },
  };
}

export function createContentCatalog<
  TItem extends { slug: string },
  TSummary extends { slug: string },
>(config: {
  adapter: ContentSourceAdapter;
  parse: (slug: string, doc: ParsedMarkdownDocument) => TItem | null;
  toSummary: (item: TItem) => TSummary;
  compare: (a: TSummary, b: TSummary) => number;
  getTags?: (summary: TSummary) => string[];
}): ContentCatalog<TItem, TSummary> {
  let cachedSlugs: string[] | null = null;
  const itemCache = new Map<string, TItem | null>();
  let cachedSummaries: TSummary[] | null = null;
  let cachedTags: TagCount[] | null = null;

  function listSlugs(): string[] {
    if (cachedSlugs === null) {
      cachedSlugs = config.adapter.listSlugs();
    }
    return cachedSlugs;
  }

  function get(slug: string): TItem | null {
    if (itemCache.has(slug)) {
      return itemCache.get(slug) ?? null;
    }
    const raw = config.adapter.readRaw(slug);
    if (raw === null) {
      itemCache.set(slug, null);
      return null;
    }
    const parsed = config.parse(slug, parseMarkdownDocument(raw));
    itemCache.set(slug, parsed);
    return parsed;
  }

  function listSummaries(): TSummary[] {
    if (cachedSummaries === null) {
      cachedSummaries = listSlugs()
        .map(get)
        .filter((item): item is TItem => item !== null)
        .map(config.toSummary)
        .sort(config.compare);
    }
    return cachedSummaries;
  }

  function getTags(): TagCount[] {
    if (!config.getTags) return [];
    if (cachedTags === null) {
      const counts = new Map<string, number>();
      for (const summary of listSummaries()) {
        for (const tag of config.getTags(summary)) {
          counts.set(tag, (counts.get(tag) ?? 0) + 1);
        }
      }
      cachedTags = [...counts.entries()]
        .map(([tag, count]) => ({ tag, slug: slugifyTag(tag), count }))
        .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
    }
    return cachedTags;
  }

  return {
    listSlugs,
    listSummaries,
    count() {
      return listSlugs().length;
    },
    get,
    getBySegments(segments: string[]) {
      return get(segments.join("/"));
    },
    getNeighbors(slug: string, order = "descending") {
      const summaries = listSummaries();
      const index = summaries.findIndex((entry) => entry.slug === slug);
      if (index === -1) return { previous: null, next: null };
      if (order === "ascending") {
        return {
          previous: summaries[index - 1] ?? null,
          next: summaries[index + 1] ?? null,
        };
      }
      return {
        previous: summaries[index + 1] ?? null,
        next: summaries[index - 1] ?? null,
      };
    },
    getTags,
    getTagSection(tagSlug: string) {
      if (!config.getTags) return null;
      const normalized = slugifyTag(decodeURIComponent(tagSlug));
      const match = getTags().find((entry) => entry.slug === normalized);
      if (!match) return null;
      const items = listSummaries().filter((summary) =>
        config.getTags!(summary).some((t) => slugifyTag(t) === normalized),
      );
      return { tag: match.tag, slug: match.slug, items };
    },
    invalidate() {
      cachedSlugs = null;
      itemCache.clear();
      cachedSummaries = null;
      cachedTags = null;
    },
  };
}
