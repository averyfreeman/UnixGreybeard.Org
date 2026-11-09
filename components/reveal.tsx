"use client";

import { useEffect, useRef, useState } from "react";

type RevealOptions = {
  element: Element;
  onVisible: () => void;
};

const visibilityTargets = new Map<Element, RevealOptions>();
const parallaxTargets = new Map<HTMLElement, number>();
let visibilityObserver: IntersectionObserver | null = null;
let parallaxFrame: number | null = null;

function getVisibilityObserver() {
  if (visibilityObserver) return visibilityObserver;

  visibilityObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        visibilityTargets.get(entry.target)?.onVisible();
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -8% 0px" },
  );

  return visibilityObserver;
}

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
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  parallax?: number;
}) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const readyFrame = window.requestAnimationFrame(() => {
      setMotionReady(true);
      if (reducedMotion) setVisible(true);
    });

    if (reducedMotion) {
      return () => window.cancelAnimationFrame(readyFrame);
    }

    const observer = getVisibilityObserver();
    const onVisible = () => {
      setVisible(true);
      observer.unobserve(element);
      visibilityTargets.delete(element);
    };

    visibilityTargets.set(element, { element, onVisible });
    observer.observe(element);

    if (parallax) addParallaxTarget(element, parallax);

    return () => {
      window.cancelAnimationFrame(readyFrame);
      observer.unobserve(element);
      visibilityTargets.delete(element);
      if (parallax) removeParallaxTarget(element);
    };
  }, [parallax]);

  return (
    <div
      ref={elementRef}
      className={`reveal ${motionReady ? "reveal-ready" : ""} ${visible ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
