import type { Metadata } from "next";
import Link from "next/link";

import { ProjectShowcaseGrid } from "@/components/project-showcase-grid";
import { POLICY_ITEMS } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Policy | Avery Freeman",
  description:
    "Public policy development accelerators, economic models, and civic accountability tools.",
};

export default function PolicyPage() {
  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Policy</li>
        </ul>
      </nav>

      <section aria-labelledby="policy-title">
        <h1 id="policy-title" className="reveal mb-4 text-balance">
          Public Policy Development Accelerators{" "}
          <em className="block text-2xl font-normal text-base-content/75 sm:inline sm:text-3xl">
            (curing cancer)
          </em>
        </h1>
        <p className="reveal text-base-content/70 mb-8">
          Policy and government projects across the active workspace and
          external repositories.
        </p>

        <ProjectShowcaseGrid items={POLICY_ITEMS} linkMode="site" />
      </section>
    </div>
  );
}
