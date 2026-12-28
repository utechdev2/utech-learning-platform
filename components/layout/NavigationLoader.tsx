"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function NavigationLoader() {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clearFallback = () => {
      if (fallbackTimer.current) {
        clearTimeout(fallbackTimer.current);
        fallbackTimer.current = null;
      }
    };

    const handleNavigation = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname &&
          destination.search === window.location.search &&
          destination.hash) return;
      if (destination.href === window.location.href) return;

      clearFallback();
      setIsLoading(true);

      // Route changes clear the loader as soon as the new pathname renders.
      // This fallback also covers query-only navigation and cancelled transitions.
      fallbackTimer.current = setTimeout(() => setIsLoading(false), 10000);
    };

    document.addEventListener("click", handleNavigation, true);
    return () => {
      document.removeEventListener("click", handleNavigation, true);
      clearFallback();
    };
  }, []);

  useEffect(() => {
    setIsLoading(false);
    if (fallbackTimer.current) {
      clearTimeout(fallbackTimer.current);
      fallbackTimer.current = null;
    }
  }, [pathname]);

  if (!isLoading) return null;

  return (
    <div className="utech-navigation-loader" role="status" aria-live="polite" aria-label="Loading page">
      <div className="utech-navigation-loader__content">
        <span className="utech-navigation-loader__spinner" aria-hidden="true" />
        <span className="utech-navigation-loader__brand">UTECH</span>
        <span className="utech-navigation-loader__message">Getting your next page ready…</span>
      </div>
    </div>
  );
}
