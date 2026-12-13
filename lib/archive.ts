import path from "node:path";

import {
  createContentCatalog,
  createFilesystemAdapter,
  toIsoDateString,
} from "./content-catalog.ts";

const archiveDirectory = path.join(process.cwd(), "content/archive");

export type ArchivePostSummary = {
  slug: string;
  segments: string[];
  title: string;
  date: string;
  description: string;
  tags: string[];
  thumbnail: string | null;
  thumbnailAlt: string;
};

export type ArchivePost = ArchivePostSummary & {
  content: string;
};

const archiveCatalog = createContentCatalog<ArchivePost, ArchivePostSummary>({
  adapter: createFilesystemAdapter(archiveDirectory, {
    excludedFiles: new Set(["index.md", "index.mdx"]),
  }),
  parse(slug, { data, content }) {
    const segments = slug.split("/");
    const fallbackTitle = (segments.at(-1) ?? slug).replace(/-/g, " ");
    const isoDate =
      toIsoDateString(data.date) ||
      (data.date ? String(data.date).slice(0, 10) : "");
    const tags = Array.isArray(data.tags)
      ? data.tags.filter((t): t is string => typeof t === "string")
      : [];
    const rawThumb =
      typeof data.thumbnail === "string" && data.thumbnail.trim()
        ? data.thumbnail.trim()
        : typeof data.image === "string" && data.image.trim()
          ? data.image.trim()
          : null;
    const title =
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : fallbackTitle;
    const rawThumbAlt =
      typeof data.thumbnailAlt === "string" && data.thumbnailAlt.trim()
        ? data.thumbnailAlt.trim()
        : typeof data.thumbnailalt === "string" && data.thumbnailalt.trim()
          ? data.thumbnailalt.trim()
          : title;

    return {
      slug,
      segments,
      title,
      date: isoDate,
      description:
        typeof data.description === "string" ? data.description.trim() : "",
      tags,
      thumbnail: rawThumb,
      thumbnailAlt: rawThumbAlt,
      content: content.trim(),
    };
  },
  toSummary(post) {
    return {
      slug: post.slug,
      segments: post.segments,
      title: post.title,
      date: post.date,
      description: post.description,
      tags: post.tags,
      thumbnail: post.thumbnail,
      thumbnailAlt: post.thumbnailAlt,
    };
  },
  compare(a, b) {
    const byDate = b.date.localeCompare(a.date);
    return byDate !== 0 ? byDate : a.title.localeCompare(b.title);
  },
});

export function getArchiveSlugs(): string[] {
  return archiveCatalog.listSlugs();
}

export function getAllArchivePosts(): ArchivePostSummary[] {
  return archiveCatalog.listSummaries();
}

export function getArchivePostBySegments(
  segments: string[],
): ArchivePost | null {
  return archiveCatalog.getBySegments(segments);
}
