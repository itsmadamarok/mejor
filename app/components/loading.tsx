'use client';

import { useEffect, useState, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function LoaderContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  // Finish the loading animation whenever the route or search params change.
  // Adjusted during render (React's recommended pattern) instead of in an effect.
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  if (routeKey !== prevRouteKey) {
    setPrevRouteKey(routeKey);
    setLoading(false);
  }

  useEffect(() => {
    // Intercept internal link clicks to trigger top loading bar
    const handleAnchorClick = (event: MouseEvent) => {
      // Ignore modified clicks (new tab/window) and already-handled clicks.
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = (event.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      const targetAttr = target.getAttribute('target');

      // Only trigger for internal navigations (not external, hash links, or target="_blank")
      if (
        href &&
        href.startsWith('/') &&
        !href.startsWith('/#') &&
        targetAttr !== '_blank' &&
        // Same page with only a different hash/query: no route change, so the
        // bar would never be cleared.
        href.split(/[?#]/)[0] !== pathname
      ) {
        setLoading(true);
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, [pathname]);

  if (!loading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none">
      {/* Top Brand Progress Bar using consistent brand colors (#CA1421 and #FFC400) */}
      <div className="h-1.5 w-full bg-[#111113]/40 overflow-hidden shadow-[0_0_15px_rgba(202,20,33,0.8)]">
        <div className="h-full bg-gradient-to-r from-[#CA1421] via-[#FFC400] to-[#CA1421] w-full animate-indeterminate origin-left" />
      </div>
    </div>
  );
}

export default function RouteLoader() {
  return (
    <Suspense fallback={null}>
      <LoaderContent />
    </Suspense>
  );
}