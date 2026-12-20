"use client";

import { useMemo, useState } from "react";
import type { SyncedRepository } from "@/lib/repositories";

interface RepoBrowserProps {
  pinned: SyncedRepository[];
  other: SyncedRepository[];
}

function RepoCard({ repo }: { repo: SyncedRepository }) {
  return (
    <article className="card project-card reveal h-full min-w-0 overflow-hidden">
      {repo.previewImage ? (
        <figure className="relative aspect-video overflow-hidden border-b border-base-content/10 bg-base-300/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={repo.previewImage}
            alt={`${repo.name} README preview`}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        </figure>
      ) : null}
      <div className="card-body min-w-0">
        <div className="project-card-meta">
          <div className="flex flex-wrap items-center gap-1.5">
            {repo.pinned ? (
              <span className="badge badge-primary badge-xs">Pinned</span>
            ) : null}
            {repo.language ? (
              <span className="badge badge-outline badge-xs">
                {repo.language}
              </span>
            ) : null}
            {repo.fork ? (
              <span className="badge badge-ghost badge-xs">Fork</span>
            ) : null}
          </div>
          {repo.updated_at ? (
            <time dateTime={repo.updated_at}>
              {repo.updated_at.slice(0, 10)}
            </time>
          ) : null}
        </div>

        <h3 className="card-title text-lg break-words">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {repo.name}
          </a>
        </h3>

        <p className="text-sm text-base-content/75">
          {repo.description || "Public GitHub repository."}
        </p>

        {repo.topics.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1">
            {repo.topics.slice(0, 4).map((topic) => (
              <span key={topic} className="badge badge-xs badge-outline">
                {topic}
              </span>
            ))}
          </div>
        ) : null}

        <div className="card-actions mt-auto items-center justify-between pt-3">
          <span className="font-mono text-xs text-base-content/60">
            ★ {repo.stargazers_count} · ⑂ {repo.forks_count}
          </span>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline"
          >
            GitHub ↗
          </a>
        </div>
      </div>
    </article>
  );
}

export function RepoBrowser({ pinned, other }: RepoBrowserProps) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("all");

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const repo of [...pinned, ...other]) {
      if (repo.language) set.add(repo.language);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [pinned, other]);

  const normalizedQuery = query.trim().toLowerCase();

  const matches = (repo: SyncedRepository) => {
    if (language !== "all" && repo.language !== language) return false;
    if (!normalizedQuery) return true;
    return (
      repo.name.toLowerCase().includes(normalizedQuery) ||
      (repo.description ?? "").toLowerCase().includes(normalizedQuery) ||
      repo.topics.some((t) => t.toLowerCase().includes(normalizedQuery))
    );
  };

  const filteredPinned = useMemo(
    () => pinned.filter(matches),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pinned, normalizedQuery, language],
  );
  const filteredOther = useMemo(
    () => other.filter(matches),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [other, normalizedQuery, language],
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter repositories by name, description, or topic…"
          aria-label="Filter repositories"
          className="input input-bordered input-sm w-full sm:max-w-sm"
        />
        <select
          aria-label="Filter by language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="select select-bordered select-sm"
        >
          <option value="all">All languages</option>
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      {filteredPinned.length > 0 ? (
        <section aria-labelledby="pinned-repos-title">
          <h2 id="pinned-repos-title" className="mb-4 text-2xl">
            Pinned Repositories
          </h2>
          <div className="recent-articles-grid">
            {filteredPinned.map((repo) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="all-repos-title">
        <h2 id="all-repos-title" className="mb-4 text-2xl">
          All Public Repositories ({filteredOther.length})
        </h2>
        {filteredOther.length > 0 ? (
          <div className="recent-articles-grid">
            {filteredOther.map((repo) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>
        ) : (
          <p className="text-base-content/70">
            No repositories match the current filter.
          </p>
        )}
      </section>
    </div>
  );
}
