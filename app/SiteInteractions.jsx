'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import initializeSite from './site-interactions';

export default function SiteInteractions() {
  const router = useRouter();
  const pathname = usePathname();
  const routerRef = useRef(router);
  const syncRoute = useRef(null);

  useLayoutEffect(() => {
    routerRef.current = router;
    syncRoute.current ??= initializeSite((path, replace = false) => {
      if (replace) routerRef.current.replace(path);
      else routerRef.current.push(path);
    });
    syncRoute.current(pathname);

    function followLegacyLink() {
      if (window.location.pathname !== '/') return;
      const path = { '#music': '/music', '#stocks': '/stocks' }[window.location.hash];
      if (path) router.replace(path);
    }

    followLegacyLink();
    window.addEventListener('hashchange', followLegacyLink);
    return () => window.removeEventListener('hashchange', followLegacyLink);
  }, [pathname, router]);

  return null;
}
