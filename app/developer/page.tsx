import type { Metadata } from "next";
import Link from "next/link";

import { ProjectShowcaseGrid } from "@/components/project-showcase-grid";
import { DEVELOPER_ITEMS } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Developer | Avery Freeman",
  description:
    "AI infrastructure and developer tools, including Owly clients, multi-harness plugins, and developer utilities.",
};

export default function DeveloperPage() {
  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Developer</li>
        </ul>
      </nav>

      <section aria-labelledby="developer-page-title">
        <h1 id="developer-page-title" className="reveal mb-4 text-balance">
          Developer
        </h1>
        <p className="reveal text-base-content/70 mb-8">
          AI Infrastructure and Developer Tools. Each card links to its GitHub
          repository.
        </p>

        <ProjectShowcaseGrid items={DEVELOPER_ITEMS} linkMode="repo" />
      </section>
    </div>
  );
}
