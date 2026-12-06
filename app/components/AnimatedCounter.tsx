'use client';

import { useEffect, useRef } from 'react';

/*
 * Count-up number (Phase 2).
 * - The real value is rendered on the server and stays in the HTML.
 * - Only counters that are still off-screen at hydration are reset to 0 and
 *   counted up when scrolled into view (same easing/duration as before).
 * - Frames are written directly to the DOM (no React re-render per frame).
 * - Users who prefer reduced motion always see the final value.
 */
function format(val: number, decimals: number) {
  if (decimals > 0) {
    return val.toLocaleString('es-ES', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }
  return Math.floor(val).toLocaleString('es-ES');
}

export default function AnimatedCounter({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  duration = 2,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const finalText = `${prefix}${format(value, decimals)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // Only counters that are not visible yet are reset for the count-up.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;

    const text = (v: number) => `${prefix}${format(v, decimals)}${suffix}`;
    el.textContent = text(0);
    let frame = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        let startTime: number | null = null;
        const tick = (timestamp: number) => {
          if (startTime === null) startTime = timestamp;
          const progress = Math.min(1, (timestamp - startTime) / (duration * 1000));
          // Cubic ease-out curve for natural deceleration
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = text(value * eased);
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: '0px 0px -50px 0px' }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = text(value);
    };
  }, [value, duration, prefix, suffix, decimals]);

  return <span ref={ref}>{finalText}</span>;
}
