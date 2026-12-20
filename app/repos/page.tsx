import type { Metadata } from "next";
import Link from "next/link";

import { RepoBrowser } from "@/components/repo-browser";
import { getAllRepositories } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Repos | Avery Freeman",
  description:
    "Public GitHub repositories with pinned projects featured at the top.",
};

export default function ReposPage() {
  const { pinned, other, all, generatedAt } = getAllRepositories();

  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Repos</li>
        </ul>
      </nav>

      <section aria-labelledby="repos-title">
        <h1 id="repos-title" className="reveal mb-4 text-balance">
          Repositories
        </h1>
        <p className="reveal text-base-content/70 mb-6">
          Browse <strong data-count={String(all.length)}>{all.length}</strong> public GitHub repositories
          {generatedAt ? ` · synced ${generatedAt.slice(0, 10)}` : ""}.
        </p>

        <RepoBrowser pinned={pinned} other={other} />
      </section>
    </div>
  );
}
