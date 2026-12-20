import fs from "node:fs";
import path from "node:path";

import { repositoryProjection } from "@/data/repositories.mjs";

export type SyncedRepository = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  size: number;
  pushed_at: string;
  updated_at: string;
  archived: boolean;
  fork: boolean;
  pinned: boolean;
  previewImage: string | null;
};

/** Default pinned repositories shown at the top of /repos. */
const DEFAULT_PINNED_REPOSITORIES = [
  "UnixGreybeard.Org",
  "Airflow-AI_Search-to-Blog-Article-Pipeline",
  "youtube-video-bibliographer",
  "gloamy-frontend-web",
  "gloamy-frontend-desktop",
  "geospatial-map-of-lobby-funders",
];

function previewSlugFor(fullName: string): string {
  return fullName
    .trim()
    .toLowerCase()
    .replace(/\//g, "--")
    .replace(/[^a-z0-9._-]+/g, "-");
}

function resolvePreviewImage(fullName: string): string | null {
  const slug = previewSlugFor(fullName);
  const publicPath = path.join(
    process.cwd(),
    "public",
    "repository-previews",
    `${slug}.webp`,
  );
  if (fs.existsSync(publicPath)) {
    return `/repository-previews/${slug}.webp`;
  }
  return null;
}

function readPinnedFromAttributes(): string[] {
  const attributesPath = path.join(process.cwd(), "data", "user-attributes.yaml");
  if (!fs.existsSync(attributesPath)) return DEFAULT_PINNED_REPOSITORIES;
  try {
    const raw = fs.readFileSync(attributesPath, "utf8");
    const match = raw.match(/pinnedRepositories:\s*\n((?:\s*-\s*.+\n?)+)/);
    if (!match) return DEFAULT_PINNED_REPOSITORIES;
    const parsed = match[1]
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*-\s*/, "").trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
    return parsed.length > 0 ? parsed : DEFAULT_PINNED_REPOSITORIES;
  } catch {
    return DEFAULT_PINNED_REPOSITORIES;
  }
}

export function getAllRepositories(): {
  generatedAt: string;
  username: string;
  pinned: SyncedRepository[];
  other: SyncedRepository[];
  all: SyncedRepository[];
} {
  const pinnedNames = new Set(
    readPinnedFromAttributes().map((name) => name.toLowerCase()),
  );

  const enriched: SyncedRepository[] = (repositoryProjection.repositories ?? []).map(
    (repo) => {
      const isPinned =
        pinnedNames.has(repo.name.toLowerCase()) ||
        pinnedNames.has(repo.full_name.toLowerCase());
      return {
        ...repo,
        pinned: isPinned,
        previewImage: resolvePreviewImage(repo.full_name),
      };
    },
  );

  const pinned = enriched.filter((repo) => repo.pinned);
  const other = enriched.filter((repo) => !repo.pinned);

  return {
    generatedAt: repositoryProjection.generatedAt ?? "",
    username: repositoryProjection.username ?? "averyfreeman",
    pinned,
    other,
    all: [...pinned, ...other],
  };
}

export function getRepositoryCount(): number {
  return (repositoryProjection.repositories ?? []).length;
}
