import type { Metadata } from "next";
import Link from "next/link";

import { getAllArticles, getAllTags } from "@/lib/articles";
import { ContentCarousel } from "@/components/content-carousel";

/** Shared `metadata` configuration or API value. */
export const metadata: Metadata = {
  title: "Articles | Avery Freeman",
  description: "Table of contents for Markdown articles by Avery Freeman.",
};

type ArticlesPageProps = {
  searchParams: Promise<{ tag?: string | string[] }>;
};

/** Handles the `ArticlesPage` operation. */
export default async function ArticlesPage({
  searchParams,
}: ArticlesPageProps) {
  const articles = getAllArticles();
  const allTags = getAllTags();
  const query = await searchParams;
  const selectedTag = Array.isArray(query.tag) ? query.tag[0] : query.tag;
  const visibleArticles = selectedTag
    ? articles.filter((article) => article.tags.includes(selectedTag))
    : articles;

  const maxCount =
    allTags.length > 0 ? Math.max(...allTags.map((tag) => tag.count)) : 1;

  const recentArticles = articles.slice(0, 8).map((article) => ({
    slug: article.slug,
    title: article.title,
    description: article.topic ?? undefined,
    date: article.date,
    tags: article.tags,
    type: "article" as const,
    url: `/articles/${article.slug}`,
  }));

  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Articles</li>
        </ul>
      </nav>

      <section aria-labelledby="toc-title">
        <h1 id="toc-title" className="mb-4 text-balance">
          Articles
        </h1>
        <p className="text-base-content/70 mb-6">
          Browse {articles.length} Markdown and MDX articles by tag.
        </p>

        {recentArticles.length > 0 && (
          <ContentCarousel
            items={recentArticles}
            title="Recent Articles"
            ariaLabel="Recent articles carousel"
          />
        )}

        {allTags.length > 0 && (
          <section aria-labelledby="tag-cloud-title">
            <h2 id="tag-cloud-title" className="text-xl">
              Article tags
            </h2>
            <ul
              className="tag-cloud-list"
              aria-label="Article tags sized by frequency"
            >
              {allTags.map(({ tag, count }) => {
                const ratio = Math.log1p(count) / Math.log1p(maxCount);
                const size = 0.85 + ratio * 1.55;
                return (
                  <li key={tag} style={{ fontSize: `${size}rem` }}>
                    <Link
                      href={`/articles?tag=${encodeURIComponent(tag)}`}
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

        {selectedTag ? (
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <p>
              Showing <strong>{visibleArticles.length}</strong>{" "}
              {visibleArticles.length === 1 ? "article" : "articles"} tagged{" "}
              <span className="badge badge-outline">{selectedTag}</span>
            </p>
            <Link href="/articles" className="btn btn-sm">
              Clear filter
            </Link>
          </div>
        ) : null}

        <ol className="article-list">
          {visibleArticles.map((article) => (
            <li key={article.slug} className="article-list-item">
              <Link href={`/articles/${article.slug}`}>{article.title}</Link>
              <div className="article-meta">
                <time>{article.date}</time>
                {article.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
