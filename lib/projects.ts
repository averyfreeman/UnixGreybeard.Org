import path from "node:path";

import {
  createContentCatalog,
  createFilesystemAdapter,
} from "./content-catalog.ts";

const projectsDirectory = path.join(process.cwd(), "projects");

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

export type ProjectSummary = Omit<Project, "content"> & {
  readmePreview: string;
};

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

const projectsCatalog = createContentCatalog<Project, ProjectSummary>({
  adapter: createFilesystemAdapter(projectsDirectory),
  parse(slug, { data, content }) {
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
  },
  toSummary(project) {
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
  },
  compare(a, b) {
    const byOrder = a.order - b.order;
    return byOrder !== 0 ? byOrder : b.updatedAt.localeCompare(a.updatedAt);
  },
});

export function getProjectSlugs(): string[] {
  return projectsCatalog.listSlugs();
}

export function getProject(slug: string): Project | null {
  return projectsCatalog.get(slug);
}

export function resolveProjectReadmeUrl(url: string, baseUrl: string) {
  if (!baseUrl || /^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(url)) return url;

  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}

export function getAllProjects(): ProjectSummary[] {
  return projectsCatalog.listSummaries();
}

export function getProjectBySegments(segments: string[]): Project | null {
  return projectsCatalog.getBySegments(segments);
}

export function getProjectNeighbors(slug: string): {
  previous: ProjectSummary | null;
  next: ProjectSummary | null;
} {
  return projectsCatalog.getNeighbors(slug, "ascending");
}
