import type { Metadata } from "next";
import Link from "next/link";

import { getAllArchivePosts } from "@/lib/archive";

export const metadata: Metadata = {
  title: "Archive | Avery Freeman",
  description:
    "Historic blog posts migrated from develmonk.com and the legacy VitePress archive.",
};

export default function ArchivePage() {
  const posts = getAllArchivePosts();

  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Archive</li>
        </ul>
      </nav>

      <section aria-labelledby="archive-title">
        <h1 id="archive-title" className="reveal mb-4 text-balance">
          Archive
        </h1>
        <p className="reveal text-base-content/70 mb-6">
          Browse <strong data-count={String(posts.length)}>{posts.length}</strong> historic blog articles from the develmonk.com
          archive.
        </p>

        <ol className="article-list">
          {posts.map((post) => (
            <li key={post.slug} className="article-list-item reveal">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {post.thumbnail ? (
                  <Link
                    href={`/archive/${post.slug}`}
                    className="block w-full shrink-0 overflow-hidden rounded-box border border-base-content/10 bg-base-300/40 sm:w-44"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.thumbnail}
                      alt={post.thumbnailAlt}
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                    />
                  </Link>
                ) : null}

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/archive/${post.slug}`}
                    className="font-serif text-lg font-semibold leading-snug text-base-content no-underline hover:text-primary sm:text-xl"
                  >
                    {post.title}
                  </Link>
                  {post.description ? (
                    <p className="mt-1.5 text-sm text-base-content/75">
                      {post.description}
                    </p>
                  ) : null}
                  <div className="article-meta">
                    {post.date ? <time>{post.date}</time> : null}
                    {post.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
