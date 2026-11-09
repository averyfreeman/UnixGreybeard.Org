import type { Metadata } from "next";
import Link from "next/link";

import { HistoricalReferenceExtractor } from "@/components/historical-reference-extractor";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Video Bibliographer | UnixGreybeard Dot Org",
  description: "Find historical and literary references in spoken media.",
};

export default function HistoricalReferencesPage() {
  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Video Bibliographer</li>
        </ul>
      </nav>

      <Reveal parallax={18}>
        <header className="mb-10 max-w-3xl">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-primary">
            § 04 · The spoken archive
          </p>
          <h1 className="text-balance text-5xl leading-[0.95] sm:text-7xl">
            Find the references hiding in the conversation.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-base-content/70">
            Give the bibliographer a public YouTube conversation. It will map
            fleeting quotes, books, crises, laws, and executive statements back
            to their sources—with timestamps you can actually read.
          </p>
        </header>
      </Reveal>

      <HistoricalReferenceExtractor />
    </div>
  );
}
