import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getAllTags, getTagSectionBySlug, slugifyTag } from "@/lib/articles";

type TagSectionPageProps = {
  params: Promise<{ tag: string }>;
};

export function generateStaticParams() {
  return getAllTags().map(({ slug }) => ({ tag: slug }));
}

export async function generateMetadata({
  params,
}: TagSectionPageProps): Promise<Metadata> {
  const { tag } = await params;
  const section = getTagSectionBySlug(tag);

  if (!section) {
    return { title: "Tag not found | Avery Freeman" };
  }

  return {
    title: `${section.tag} | Articles | Avery Freeman`,
    description: `Browse ${section.articles.length} articles tagged ${section.tag}.`,
  };
}

export default async function TagSectionPage({ params }: TagSectionPageProps) {
  const { tag } = await params;
  const section = getTagSectionBySlug(tag);

  if (!section) notFound();

  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/articles">Articles</Link>
          </li>
          <li>{section.tag}</li>
        </ul>
      </nav>

      <section aria-labelledby="tag-section-title">
        <h1 id="tag-section-title" className="reveal mb-4 text-balance">
          {section.tag}
        </h1>
        <p className="reveal text-base-content/70 mb-6">
          Showing{" "}
          <strong data-count={String(section.articles.length)}>
            {section.articles.length}
          </strong>{" "}
          {section.articles.length === 1 ? "article" : "articles"} in{" "}
          <span className="badge badge-outline">{section.tag}</span>
        </p>

        <ol className="article-list">
          {section.articles.map((article) => (
            <li key={article.slug} className="article-list-item reveal">
              <Link href={`/articles/${article.slug}`}>{article.title}</Link>
              <div className="article-meta">
                {article.date ? <time>{article.date}</time> : null}
                {article.tags.map((itemTag) => (
                  <Link
                    key={itemTag}
                    href={`/articles/tags/${slugifyTag(itemTag)}`}
                    className="badge badge-sm badge-outline hover:badge-primary"
                  >
                    {itemTag}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ol>

        <Link href="/articles" className="btn btn-ghost btn-sm mt-6">
          ← Back to all tags
        </Link>
      </section>
    </div>
  );
}
