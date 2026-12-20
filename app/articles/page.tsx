import type { Metadata } from "next";
import Link from "next/link";

import { LegacyTagRedirect } from "@/components/legacy-tag-redirect";
import { getAllArticles, getAllTags, slugifyTag } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Articles | Avery Freeman",
  description: "Table of contents for articles by Avery Freeman.",
};

export default function ArticlesPage() {
  const articles = getAllArticles();
  const allTags = getAllTags();

  const maxCount =
    allTags.length > 0 ? Math.max(...allTags.map((tag) => tag.count)) : 1;

  const recentArticles = articles.slice(0, 4);

  return (
    <div className="content-panel">
      <LegacyTagRedirect />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Articles</li>
        </ul>
      </nav>

      <section aria-labelledby="toc-title">
        <h1 id="toc-title" className="reveal mb-4 text-balance">
          Articles
        </h1>
        <p className="reveal text-base-content/70 mb-6">
          Browse <strong data-count={String(articles.length)}>{articles.length}</strong> articles by tag
        </p>

        {allTags.length > 0 && (
          <section aria-labelledby="tag-cloud-title" className="reveal mb-10">
            <h2 id="tag-cloud-title" className="text-xl">
              Tags
            </h2>
            <ul
              className="tag-cloud-list"
              aria-label="Article tags sized by frequency"
            >
              {allTags.map(({ tag, slug, count }) => {
                const ratio = Math.log1p(count) / Math.log1p(maxCount);
                const size = 0.85 + ratio * 1.55;
                return (
                  <li key={slug} style={{ fontSize: `${size}rem` }}>
                    <Link
                      href={`/articles/tags/${slug}`}
                      className="tag-cloud-link"
                    >
                      {tag} <span className="tag-cloud-count">({count})</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {recentArticles.length > 0 && (
          <section aria-labelledby="recent-articles-title">
            <h2 id="recent-articles-title" className="reveal mb-4 text-2xl">
              Recent Articles
            </h2>
            <div className="recent-articles-grid">
              {recentArticles.map((article) => (
                <article
                  key={article.slug}
                  className="card project-card reveal h-full min-w-0"
                >
                  <div className="card-body min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge badge-sm">Article</span>
                      {article.date ? (
                        <time className="font-mono text-xs text-base-content/60">
                          {article.date}
                        </time>
                      ) : null}
                    </div>
                    <h3 className="card-title text-lg leading-snug break-words">
                      <Link href={`/articles/${article.slug}`}>
                        {article.title}
                      </Link>
                    </h3>
                    {article.topic ? (
                      <p className="text-sm text-base-content/70">
                        {article.topic}
                      </p>
                    ) : null}
                    {article.tags.length > 0 ? (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {article.tags.slice(0, 3).map((tag) => (
                          <Link
                            key={tag}
                            href={`/articles/tags/${slugifyTag(tag)}`}
                            className="badge badge-sm badge-outline hover:badge-primary"
                          >
                            {tag}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                    <div className="card-actions mt-auto justify-end pt-3">
                      <Link
                        href={`/articles/${article.slug}`}
                        className="btn btn-sm"
                      >
                        Read
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
