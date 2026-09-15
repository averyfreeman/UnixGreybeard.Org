import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const projectsDirectory = path.join(process.cwd(), "projects");

/** Describes the `Project` data contract. */
export type Project = {
  slug: string;
  title: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  updatedAt: string;
  url: string;
  topics: string[];
  isFork: boolean;
  size: number;
  order: number;
  readmeBaseUrl: string;
  content: string;
};

/** Describes the `ProjectSummary` data contract. */
export type ProjectSummary = Omit<Project, "content"> & {
  readmePreview: string;
};

function isMarkdown(fileName: string) {
  return fileName.endsWith(".md") || fileName.endsWith(".mdx");
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.mdx?$/, "");
}

function collectSlugs(directory: string, prefix = ""): string[] {
  let entries: fs.Dirent[];

  try {
    entries = fs.readdirSync(directory, { withFileTypes: true });
  } catch {
    return [];
  }

  return entries.flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];

    const relativePath = prefix ? prefix + "/" + entry.name : entry.name;
    if (entry.isDirectory()) {
      return collectSlugs(path.join(directory, entry.name), relativePath);
    }

    return entry.isFile() && isMarkdown(entry.name)
      ? [stripExtension(relativePath)]
      : [];
  });
}

function numberValue(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function stringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function booleanValue(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function readmePreview(content: string) {
  return content.split(/\r?\n/).slice(0, 50).join("\n").trim();
}

function isSafeSlug(slug: string) {
  return (
    Boolean(slug) &&
    slug
      .split("/")
      .every((segment) => segment && segment !== "." && segment !== "..")
  );
}

function resolveProjectPath(slug: string) {
  if (!isSafeSlug(slug)) return null;

  for (const extension of [".md", ".mdx"]) {
    const candidate = path.join(projectsDirectory, slug + extension);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  return null;
}

function toSummary(project: Project): ProjectSummary {
  return {
    slug: project.slug,
    title: project.title,
    description: project.description,
    language: project.language,
    stars: project.stars,
    forks: project.forks,
    updatedAt: project.updatedAt,
    url: project.url,
    topics: project.topics,
    isFork: project.isFork,
    size: project.size,
    order: project.order,
    readmeBaseUrl: project.readmeBaseUrl,
    readmePreview: readmePreview(project.content),
  };
}

/** Handles the `getProjectSlugs` operation. */
export function getProjectSlugs(): string[] {
  return collectSlugs(projectsDirectory).sort();
}

/** Handles the `getProject` operation. */
export function getProject(slug: string): Project | null {
  const filePath = resolveProjectPath(slug);
  if (!filePath) return null;

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);

    return {
      slug,
      title: stringValue(data.title, slug),
      description: stringValue(data.description),
      language: stringValue(data.language),
      stars: numberValue(data.stars),
      forks: numberValue(data.forks),
      updatedAt: stringValue(data.updatedAt),
      url: stringValue(data.url),
      topics: stringArray(data.topics),
      isFork: booleanValue(data.isFork),
      size: numberValue(data.size),
      order: numberValue(data.order, Number.MAX_SAFE_INTEGER),
      readmeBaseUrl: stringValue(data.readmeBaseUrl),
      content: content.trim(),
    };
  } catch {
    return null;
  }
}

/** Handles the `resolveProjectReadmeUrl` operation. */
export function resolveProjectReadmeUrl(url: string, baseUrl: string) {
  if (!baseUrl || /^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(url)) return url;

  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}

/** Handles the `getAllProjects` operation. */
export function getAllProjects(): ProjectSummary[] {
  return getProjectSlugs()
    .map(getProject)
    .filter((project): project is Project => project !== null)
    .map(toSummary)
    .sort((a, b) => {
      const byOrder = a.order - b.order;
      return byOrder !== 0 ? byOrder : b.updatedAt.localeCompare(a.updatedAt);
    });
}

/** Handles the `getProjectBySegments` operation. */
export function getProjectBySegments(segments: string[]): Project | null {
  return getProject(segments.join("/"));
}

/** Handles the `getProjectNeighbors` operation. */
export function getProjectNeighbors(slug: string): {
  previous: ProjectSummary | null;
  next: ProjectSummary | null;
} {
  const projects = getAllProjects();
  const index = projects.findIndex((project) => project.slug === slug);

  if (index === -1) return { previous: null, next: null };

  return {
    previous: projects[index - 1] ?? null,
    next: projects[index + 1] ?? null,
  };
}
