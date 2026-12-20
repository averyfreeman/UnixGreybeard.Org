import Link from "next/link";

import { ShowcaseCarousel } from "@/components/showcase-carousel";
import {
  OTHER_DETECTED_PLUGIN_REPOS,
  type ShowcaseItem,
} from "@/lib/showcase";

export function DeveloperCarousel({ items }: { items: ShowcaseItem[] }) {
  return (
    <div>
      <ShowcaseCarousel
        items={items}
        title="AI Infrastructure and Developer Tools"
        titleAccent=""
        subtitle="Owly clients, multi-harness plugins, and developer tools"
        sectionId="developer-title"
        ctaHref="/developer"
        ctaLabel="View all in Developer →"
        carouselAriaLabel="Developer carousel"
      />

      {OTHER_DETECTED_PLUGIN_REPOS.length > 0 ? (
        <section
          className="mx-auto mt-6 w-full max-w-4xl"
          aria-labelledby="other-detected-plugins-title"
        >
          <h3
            id="other-detected-plugins-title"
            className="mb-2 text-base font-semibold"
          >
            Other detected plugins
          </h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-base-content/75">
            {OTHER_DETECTED_PLUGIN_REPOS.map((repo) => (
              <li key={repo.name}>
                <Link
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link link-hover font-mono text-xs"
                >
                  {repo.name} ↗
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
