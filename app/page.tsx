import { HeroPanel } from "@/components/hero-panel";

/** Handles the `Home` operation. */
export default function Home() {
  return (
    <>
      <HeroPanel
        subtitle="Because Everyone Needs A Hobby"
        imageSrc="/dj_diploma.jpg"
        imageAlt="DJ diploma displayed on a desk"
        ctaHref="/articles"
        ctaLabel="Open the articles table of contents"
        ctaImageSrc="/articles_icon_612x612.jpg"
      />
    </>
  );
}
