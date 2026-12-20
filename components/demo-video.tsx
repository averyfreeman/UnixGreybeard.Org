"use client";

import { useEffect, useRef, useState } from "react";

export function DemoVideo({
  src,
  poster,
  alt,
  loading = "lazy",
}: {
  src: string;
  poster: string;
  alt: string;
  loading?: "eager" | "lazy";
}) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const video = videoRef.current;
    if (!video) return;
    void video.play().catch(() => {});
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={poster}
        alt={alt}
        loading={loading}
        className="pointer-events-none h-full w-full object-cover object-top"
      />
    );
  }

  return (
    <video
      ref={videoRef}
      className="pointer-events-none h-full w-full object-cover object-top"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      aria-label={alt}
    >
      <source src={src} type="video/webm" />
    </video>
  );
}
