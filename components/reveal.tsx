"use client";

import { useEffect, useRef } from "react";

const parallaxTargets = new Map<HTMLElement, number>();
let parallaxFrame: number | null = null;

function updateParallax() {
  parallaxFrame = null;

  for (const [element, amount] of parallaxTargets) {
    const bounds = element.getBoundingClientRect();
    const distanceFromCenter =
      bounds.top + bounds.height / 2 - window.innerHeight / 2;
    const progress = Math.max(
      -1,
      Math.min(1, distanceFromCenter / window.innerHeight),
    );
    element.style.setProperty("--reveal-parallax", `${progress * amount}px`);
  }
}

function requestParallaxUpdate() {
  if (parallaxFrame === null) {
    parallaxFrame = window.requestAnimationFrame(updateParallax);
  }
}

function addParallaxTarget(element: HTMLElement, amount: number) {
  parallaxTargets.set(element, amount);
  if (parallaxTargets.size === 1) {
    window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
    window.addEventListener("resize", requestParallaxUpdate);
  }
  requestParallaxUpdate();
}

function removeParallaxTarget(element: HTMLElement) {
  parallaxTargets.delete(element);
  if (parallaxTargets.size === 0) {
    window.removeEventListener("scroll", requestParallaxUpdate);
    window.removeEventListener("resize", requestParallaxUpdate);
  }
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  parallax = 0,
  variant = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  parallax?: number;
  variant?: "up" | "left";
}) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !parallax) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) return;

    addParallaxTarget(element, parallax);
    return () => {
      removeParallaxTarget(element);
    };
  }, [parallax]);

  const variantClass = variant === "left" ? "reveal-left" : "";

  return (
    <div
      ref={elementRef}
      className={`reveal ${variantClass} ${className}`.trim()}
      data-reveal-delay={delay ? String(delay) : undefined}
      style={
        delay
          ? ({ transitionDelay: `${delay}ms` } as React.CSSProperties)
          : undefined
      }
    >
      {children}
    </div>
  );
}
