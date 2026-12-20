import { ShowcaseCarousel } from "@/components/showcase-carousel";
import type { ShowcaseItem } from "@/lib/showcase";

export function TerminalUtilitiesCarousel({
  items,
}: {
  items: ShowcaseItem[];
}) {
  return (
    <ShowcaseCarousel
      items={items}
      title="Terminal Utilities"
      titleAccent=""
      subtitle="Command-line tools for file, network, and system work"
      sectionId="terminal-utilities-title"
      ctaHref="/repos"
      ctaLabel="View all in Repos →"
      carouselAriaLabel="Terminal utilities carousel"
    />
  );
}
