import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { getArchivePostBySegments, getArchiveSlugs } from "@/lib/archive";

type ArchivePostPageProps = {
  params: Promise<{ slug: string[] }>;
};

function resolveArchiveUrl(url: string): string {
  if (url.startsWith("/posts/")) {
    return `/archive/${url.slice("/posts/".length)}`;
  }
  if (url === "/case-studies/geospatial-map-of-lobby-funders") {
    return "/showcase";
  }
  return url;
}

export function generateStaticParams() {
  return getArchiveSlugs().map((slug) => ({ slug: slug.split("/") }));
}

export async function generateMetadata({
  params,
}: ArchivePostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getArchivePostBySegments(slug);
  if (!post) return { title: "Archive post not found | Avery Freeman" };
  return {
    title: `${post.title} | Archive | Avery Freeman`,
    description:
      post.description || `Archived post from ${post.date || "develmonk.com"}.`,
  };
}

export default async function ArchivePostPage({
  params,
}: ArchivePostPageProps) {
  const { slug } = await params;
  const post = getArchivePostBySegments(slug);
  if (!post) notFound();

  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/archive">Archive</Link>
          </li>
          <li aria-current="page">{post.title}</li>
        </ul>
      </nav>

      <article>
        <header className="article-header mb-8 border-b border-base-content/10 pb-6">
          <h1 className="text-balance">{post.title}</h1>
          <div className="text-base-content/60 mt-4 flex flex-wrap items-center gap-2 text-sm">
            {post.date ? (
              <time dateTime={post.date} className="font-mono">
                {post.date}
              </time>
            ) : null}
            {post.tags.map((tag) => (
              <span key={tag} className="badge badge-sm badge-outline">
                {tag}
              </span>
            ))}
          </div>
        </header>

        {post.thumbnail ? (
          <figure className="mb-8 overflow-hidden rounded-box border border-base-content/10 bg-base-300/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.thumbnail}
              alt={post.thumbnailAlt}
              className="max-h-[28rem] w-full object-cover"
            />
          </figure>
        ) : null}

        <div className="prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            urlTransform={resolveArchiveUrl}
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
                // eslint-disable-next-line @next/next/no-img-element
                <img alt={alt ?? ""} loading="lazy" {...props} />
              ),
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </article>

      <Link href="/archive" className="btn btn-ghost btn-sm mt-8">
        ← Back to archive
      </Link>
    </div>
  );
}
