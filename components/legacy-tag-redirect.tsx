"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

function slugifyClientTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function LegacyTagRedirect() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const legacyTag = params.get("tag");
    if (legacyTag) {
      const slug = slugifyClientTag(legacyTag);
      if (slug) {
        router.replace(`/articles/tags/${slug}`);
      }
    }
  }, [router]);

  return null;
}
