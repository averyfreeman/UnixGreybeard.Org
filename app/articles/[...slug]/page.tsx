import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  getArticleBySegments,
  getArticleNeighbors,
  getArticleSlugs,
  resolveArticleResourceUrl,
  slugifyTag,
} from "@/lib/articles";

type ArticlePageProps = {
  params: Promise<{ slug: string[] }>;
};

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug: slug.split("/") }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySegments(slug);

  if (!article) {
    return { title: "Article not found | Avery Freeman" };
  }

  return {
    title: `${article.title} | Avery Freeman`,
    description: article.topic
      ? `${article.topic} article${article.date ? ` from ${article.date}` : ""}.`
      : `Markdown article${article.date ? ` from ${article.date}` : ""}.`,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySegments(slug);
  if (!article) notFound();
  const neighbors = getArticleNeighbors(article.slug);
  const primarySection = article.tags[0] ?? article.topic;
  const primarySectionSlug = primarySection ? slugifyTag(primarySection) : null;
  const articleBreadcrumbLabel =
    article.segments.at(-1)?.replace(/__split_\d+.*$/, "") ?? article.title;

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
          {primarySection && primarySectionSlug ? (
            <li>
              <Link href={`/articles/tags/${primarySectionSlug}`}>
                {primarySection}
              </Link>
            </li>
          ) : null}
          <li aria-current="page">{articleBreadcrumbLabel}</li>
        </ul>
      </nav>

      <article>
        <header className="article-header reveal mb-8 border-b border-base-content/10 pb-6">
          <h1 className="text-balance">{article.title}</h1>
          <div className="text-base-content/60 mt-4 flex flex-wrap items-center gap-2 text-sm">
            {article.date ? (
              <time dateTime={article.date} className="font-mono">
                {article.date}
              </time>
            ) : null}
            {article.tags.map((tag) => (
              <Link
                key={tag}
                href={`/articles/tags/${slugifyTag(tag)}`}
                className="badge badge-sm badge-outline hover:badge-primary"
              >
                {tag}
              </Link>
            ))}
          </div>
        </header>

        <div className="prose reveal">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            urlTransform={(url) => resolveArticleResourceUrl(article.slug, url)}
            components={{
              a: ({ href, ...props }) => {
                const external =
                  typeof href === "string" && /^https?:\/\//.test(href);
                return (
                  <a
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noreferrer noopener" }
                      : {})}
                    {...props}
                  />
                );
              },
              img: ({ alt, ...props }) => (
                // Markdown attachments do not reliably expose intrinsic dimensions.
                // eslint-disable-next-line @next/next/no-img-element
                <img alt={alt ?? ""} loading="lazy" {...props} />
              ),
            }}
          >
            {article.content}
          </ReactMarkdown>
        </div>
      </article>

      <nav
        className="mt-10 grid gap-3 border-t border-base-content/10 pt-6 sm:grid-cols-2"
        aria-label="Article navigation"
      >
        {neighbors.previous ? (
          <Link
            href={"/articles/" + neighbors.previous.slug}
            className="btn h-auto min-h-12 justify-start whitespace-normal text-left"
          >
            <span aria-hidden="true">←</span> {neighbors.previous.title}
          </Link>
        ) : (
          <span />
        )}
        {neighbors.next ? (
          <Link
            href={"/articles/" + neighbors.next.slug}
            className="btn h-auto min-h-12 justify-end whitespace-normal text-right"
          >
            {neighbors.next.title} <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </nav>

      <Link href="/articles" className="btn btn-ghost btn-sm mt-4">
        Back to all articles
      </Link>
    </div>
  );
}
