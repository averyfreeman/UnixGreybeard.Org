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
        <h1 id="archive-title" className="mb-4 text-balance">
          Archive
        </h1>
        <p className="text-base-content/70 mb-6">
          Browse {posts.length} historic blog articles from the develmonk.com
          archive.
        </p>

        <ol className="article-list">
          {posts.map((post) => (
            <li key={post.slug} className="article-list-item">
              <Link href={`/archive/${post.slug}`}>{post.title}</Link>
              {post.description ? (
                <p className="mt-1 text-sm text-base-content/70">
                  {post.description}
                </p>
              ) : null}
              <div className="article-meta">
                {post.date ? <time>{post.date}</time> : null}
                {post.tags.map((tag) => (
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
