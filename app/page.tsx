import { HeroPanel } from "@/components/hero-panel";

export default function Home() {
  return (
    <>
      <HeroPanel
        subtitle="Because Everybody Needs A Hobby"
        imageSrc="/dj_diploma.webp"
        imageAlt="DJ diploma displayed on a desk"
        ctaHref="/articles"
        ctaLabel="Open the articles table of contents"
        ctaImageSrc="/coffee-cup-icon.webp"
      />
    </>
  );
}
