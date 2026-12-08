'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useRef } from 'react';

/*
 * Scroll-reveal helpers (Phase 2: framer-motion replaced by
 * IntersectionObserver + CSS transitions, see `[data-reveal]` in globals.css).
 *
 * - Content is rendered VISIBLE in the server HTML, so text and images are
 *   crawlable/paintable without JavaScript and do not delay LCP.
 * - After hydration, blocks that are still outside the viewport are hidden
 *   instantly (the user cannot see this) and fade/slide in when scrolled into
 *   view, with the same timing and easing as before:
 *     FadeIn       0.7 s (+ optional delay)
 *     FadeInItem   0.6 s, staggered by 0.15 s inside FadeInStagger
 * - Blocks already on screen at hydration (e.g. the hero) stay as they are.
 * - Users who prefer reduced motion never get hidden content.
 */

const STAGGER_SECONDS = 0.15;
const ROOT_MARGIN = '0px 0px -50px 0px';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function isInViewport(el: Element) {
  const rect = el.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

/**
 * Low-level reveal hook. Also used by the /instalacion steps, whose CSS
 * (`[data-reveal] .step-*` in globals.css) animates parts of the block.
 * `onReveal` may return extra seconds the reveal styles must stay applied.
 */
export function useReveal(onReveal?: (el: HTMLDivElement) => number) {
  const ref = useRef<HTMLDivElement>(null);
  const onRevealRef = useRef(onReveal);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    if (isInViewport(el)) return;

    el.dataset.reveal = 'hidden';
    let cleanup: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          const extra = onRevealRef.current?.(el) ?? 0;
          el.dataset.reveal = 'visible';
          observer.disconnect();
          // Remove the reveal styles once finished so the element's own
          // Tailwind transitions (hover effects) apply again.
          const delay = parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0;
          cleanup = window.setTimeout(() => {
            delete el.dataset.reveal;
          }, (0.7 + delay + extra) * 1000 + 100);
        }
      },
      { rootMargin: ROOT_MARGIN }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(cleanup);
    };
  }, []);

  return ref;
}

export function FadeIn({ children, delay = 0, className = "" }: { children: ReactNode, delay?: number, className?: string }) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal-self ${className}`}
      style={delay ? ({ '--reveal-delay': `${delay}s` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}

function applyStagger(container: HTMLDivElement) {
  // Stagger the items that belong to this container (not to a nested one).
  const items = Array.from(container.querySelectorAll<HTMLElement>('.reveal-item')).filter(
    (item) => item.parentElement?.closest('[data-stagger]') === container
  );
  items.forEach((item, i) => item.style.setProperty('--reveal-delay', `${i * STAGGER_SECONDS}s`));
  // Extra time (s) until the last staggered item has finished.
  return Math.max(0, items.length - 1) * STAGGER_SECONDS;
}

export function FadeInStagger({ children, className = "" }: { children: ReactNode, className?: string }) {
  const ref = useReveal(applyStagger);
  return (
    <div ref={ref} data-stagger="" className={className}>
      {children}
    </div>
  );
}

export function FadeInItem({ children, className = "" }: { children: ReactNode, className?: string }) {
  return <div className={`reveal-item ${className}`}>{children}</div>;
}
