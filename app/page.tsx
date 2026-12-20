import { DeveloperCarousel } from "@/components/developer-carousel";
import { HeroPanel } from "@/components/hero-panel";
import { ShowcaseCarousel } from "@/components/showcase-carousel";
import { TerminalUtilitiesCarousel } from "@/components/terminal-utilities-carousel";
import {
  DEVELOPER_ITEMS,
  POLICY_ITEMS,
  TERMINAL_UTILITY_ITEMS,
} from "@/lib/showcase";

export default function Home() {
  return (
    <HeroPanel
      subtitle="Because Everybody Needs A Hobby"
      ctaHref="/articles"
      ctaLabel="Open the articles table of contents"
      ctaImageSrc="/coffee-cup-icon.webp"
    >
      <div className="space-y-6">
        <DeveloperCarousel items={DEVELOPER_ITEMS} />
        <ShowcaseCarousel items={POLICY_ITEMS} />
        <TerminalUtilitiesCarousel items={TERMINAL_UTILITY_ITEMS} />
      </div>
    </HeroPanel>
  );
}
