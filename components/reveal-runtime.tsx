"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function animateCount(el: HTMLElement) {
  const final = el.dataset.count || el.textContent || "";
  const match = final.match(/^([\d.,]+)(.*)$/);
  if (!match) return;

  const target = parseFloat(match[1].replace(/,/g, ""));
  if (Number.isNaN(target)) return;

  const decimals = (match[1].split(".")[1] || "").length;
  const useCommas = match[1].includes(",");
  const suffix = match[2];
  const start = performance.now();
  const duration = 900;

  const format = (value: number) => {
    const fixed = value.toFixed(decimals);
    if (!useCommas) return `${fixed}${suffix}`;
    const [intPart, decPart] = fixed.split(".");
    const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${decPart !== undefined ? `${withCommas}.${decPart}` : withCommas}${suffix}`;
  };

  const frame = (now: number) => {
    const t = easeOutCubic(clamp01((now - start) / duration));
    el.textContent = format(target * t);
    if (t < 1) {
      window.requestAnimationFrame(frame);
    } else {
      el.textContent = final;
    }
  };

  window.requestAnimationFrame(frame);
}

function triggerSheen(el: HTMLElement) {
  el.classList.add("sheen");
  el.addEventListener("animationend", () => el.classList.remove("sheen"), {
    once: true,
  });
}

export function RevealRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = prefersReducedMotion();

    // 1. Scroll-triggered .reveal with automatic sibling stagger (port of rtk-ldp/src/scripts/reveal.ts)
    const revealElements = (root: ParentNode) => {
      const nodes = Array.from(
        root.querySelectorAll<HTMLElement>(".reveal:not(.revealed)"),
      );
      if (nodes.length === 0) return [];

      if (reduced || typeof IntersectionObserver === "undefined") {
        nodes.forEach((el) => el.classList.add("revealed"));
        return [];
      }

      const groups = new Map<Element, HTMLElement[]>();
      for (const el of nodes) {
        const parent = el.parentElement;
        if (!parent) continue;
        let siblings = groups.get(parent);
        if (!siblings) {
          siblings = [];
          groups.set(parent, siblings);
        }
        siblings.push(el);
      }

      groups.forEach((siblings) => {
        if (siblings.length >= 2) {
          siblings.forEach((el, i) => {
            if (!el.style.transitionDelay && !el.dataset.revealDelay) {
              el.style.transitionDelay = `${(i % 6) * 80}ms`;
            }
          });
        }
      });

      return nodes;
    };

    const revealObserver =
      !reduced && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  entry.target.classList.add("revealed");
                  revealObserver?.unobserve(entry.target);
                }
              }
            },
            { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
          )
        : null;

    // 2. Count-up stats on viewport entry (port of rtk-ldp/src/scripts/landing-v3.ts initCountUp)
    const countObserver =
      !reduced && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const el = entry.target as HTMLElement;
                if (!el.dataset.counted) {
                  el.dataset.counted = "1";
                  animateCount(el);
                }
                countObserver?.unobserve(el);
              }
            },
            { threshold: 0.4 },
          )
        : null;

    // 3. CTA sheen sweep on viewport entry (port of rtk-ldp/src/scripts/landing-v3.ts initButtonSheen)
    const sheenObserver =
      !reduced && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const el = entry.target as HTMLElement;
                if (el.dataset.sheened) continue;
                if (
                  typeof el.checkVisibility === "function" &&
                  !el.checkVisibility()
                ) {
                  continue;
                }
                el.dataset.sheened = "1";
                sheenObserver?.unobserve(el);
                triggerSheen(el);
              }
            },
            { threshold: 0.85 },
          )
        : null;

    const observeSubtree = (root: ParentNode) => {
      const pendingReveals = revealElements(root);
      if (revealObserver) {
        pendingReveals.forEach((el) => revealObserver.observe(el));
      }

      if (countObserver) {
        root
          .querySelectorAll<HTMLElement>("[data-count]:not([data-counted])")
          .forEach((el) => countObserver.observe(el));
      }

      if (sheenObserver) {
        root
          .querySelectorAll<HTMLElement>(".sheen-cta:not([data-sheened])")
          .forEach((el) => sheenObserver.observe(el));
      }
    };

    let started = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    const start = () => {
      if (started) return;
      started = true;
      observeSubtree(document);
    };

    if (
      !reduced &&
      typeof document.fonts?.ready?.then === "function"
    ) {
      fallbackTimer = setTimeout(start, 1500);
      document.fonts.ready.then(() => {
        if (fallbackTimer) clearTimeout(fallbackTimer);
        start();
      });
    } else {
      start();
    }

    // Re-observe dynamically rendered elements (e.g., search/filter results)
    const mutationObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver((mutations) => {
            if (!started) return;
            for (const mutation of mutations) {
              for (const node of mutation.addedNodes) {
                if (!(node instanceof HTMLElement)) continue;
                if (node.matches(".reveal:not(.revealed)")) {
                  if (reduced || !revealObserver) {
                    node.classList.add("revealed");
                  } else {
                    revealObserver.observe(node);
                  }
                }
                observeSubtree(node);
              }
            }
          })
        : null;

    mutationObserver?.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // 4. Subtle 3D perspective pointer-tilt on [data-tilt] containers (port of rtk-ldp hero visual tilt)
    const tiltCleanups: Array<() => void> = [];
    if (!reduced) {
      document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((host) => {
        const surface =
          host.querySelector<HTMLElement>("[data-tilt-surface]") ?? host;
        const onMove = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const rect = host.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const relX = (event.clientX - rect.left) / rect.width - 0.5;
          const relY = 0.5 - (event.clientY - rect.top) / rect.height;
          surface.style.setProperty("--px", `${(relX * 3.5).toFixed(2)}deg`);
          surface.style.setProperty("--py", `${(relY * 2.5).toFixed(2)}deg`);
        };
        const onLeave = () => {
          surface.style.setProperty("--px", "0deg");
          surface.style.setProperty("--py", "0deg");
        };
        host.addEventListener("pointermove", onMove);
        host.addEventListener("pointerleave", onLeave);
        tiltCleanups.push(() => {
          host.removeEventListener("pointermove", onMove);
          host.removeEventListener("pointerleave", onLeave);
          onLeave();
        });
      });
    }

    return () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      revealObserver?.disconnect();
      countObserver?.disconnect();
      sheenObserver?.disconnect();
      mutationObserver?.disconnect();
      tiltCleanups.forEach((cleanup) => cleanup());
    };
  }, [pathname]);

  return null;
}
