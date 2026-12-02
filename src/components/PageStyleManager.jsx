'use client';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useEffect, useState } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function getStylesheetForPath(pathname) {
  if (!pathname || pathname === '/' || pathname === '/index.html') {
    return '/assets/css/home.css';
  }

  const clean = pathname.replace(/\/$/, '').split('?')[0].split('#')[0];

  if (!clean || clean === '/') return '/assets/css/home.css';
  if (clean === '/services') return '/assets/css/services.css';
  if (clean === '/portfolio') return '/assets/css/portfolio.css';
  if (clean === '/testimonials') return '/assets/css/testimonials.css';
  if (clean === '/contact') return '/assets/css/contact.css';

  if (clean.includes('/services/interior-painting')) return '/assets/css/interior-painting.css';
  if (clean.includes('/services/exterior-painting')) return '/assets/css/exterior-painting.css';
  if (clean.includes('/services/limewash-specialist')) return '/assets/css/limewash-specialist.css';
  if (clean.includes('/services/decorative-finishes')) return '/assets/css/decorative-finishes.css';
  if (clean.includes('/services/cabinet-refinishing') || clean.includes('/services/spray-refinishing')) {
    return '/assets/css/cabinet-refinishing.css';
  }
  if (clean.includes('/services/commercial-painting')) return '/assets/css/commercial-painting.css';

  // Dynamic service slugs like /services/[slug]
  if (clean.startsWith('/services/')) {
    const slug = clean.split('/')[2];
    if (slug) return `/assets/css/${slug}.css`;
  }

  if (clean.startsWith('/admin')) {
    return '/assets/css/admin.css';
  }

  return '/assets/css/home.css';
}

function isLinkReady(link) {
  if (!link) return false;
  if (link.dataset.cssStatus === 'loaded' || link.dataset.cssStatus === 'error') {
    return true;
  }
  try {
    return Boolean(link.sheet);
  } catch {
    return true;
  }
}

export function PageStyleManager() {
  const pathname = usePathname();
  const targetCss = getStylesheetForPath(pathname);
  // Keep initial SSR href immutable so React never mutates href in-place
  // or unmounts its own SSR <link> during client-side navigation.
  const [ssrCss] = useState(() => targetCss);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') return;

    let cancelled = false;
    let rafId = 0;

    const disableOtherPageLinks = (activeLink) => {
      const ssrLink = document.getElementById('ssr-page-style');
      if (ssrLink && ssrLink !== activeLink) {
        ssrLink.disabled = true;
      }

      document.querySelectorAll('link[data-dynamic-css="true"]').forEach((link) => {
        if (link !== activeLink) {
          link.disabled = true;
        }
      });

      // Remove any stray Next.js / React-hoisted /assets/css/ links we do not manage
      const allLinks = document.head.querySelectorAll('link[rel="stylesheet"], link[data-precedence]');
      allLinks.forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (
          href.includes('/assets/css/') &&
          link !== activeLink &&
          link !== ssrLink &&
          link.getAttribute('data-dynamic-css') !== 'true'
        ) {
          link.remove();
        }
      });
    };

    const ssrLink = document.getElementById('ssr-page-style');

    if (!targetCss) {
      disableOtherPageLinks(null);
      document.documentElement.dataset.readyPageCss = '';
      return;
    }

    // Returning to or staying on the initial SSR stylesheet: toggle enabled synchronously.
    if (ssrLink && targetCss === ssrCss) {
      ssrLink.disabled = false;
      disableOtherPageLinks(ssrLink);

      const markReady = (status) => {
        if (cancelled) return;
        ssrLink.dataset.cssStatus = status;
        document.documentElement.dataset.readyPageCss = targetCss;
      };

      if (isLinkReady(ssrLink)) {
        markReady(ssrLink.dataset.cssStatus || 'loaded');
        return;
      }

      if (document.documentElement.dataset.readyPageCss === targetCss) {
        delete document.documentElement.dataset.readyPageCss;
      }

      const onLoad = () => markReady('loaded');
      const onError = () => markReady('error');
      ssrLink.addEventListener('load', onLoad, { once: true });
      ssrLink.addEventListener('error', onError, { once: true });
      return () => {
        cancelled = true;
        ssrLink.removeEventListener('load', onLoad);
        ssrLink.removeEventListener('error', onError);
      };
    }

    // Reuse previously cached dynamic stylesheet if available, otherwise append a new one
    // while keeping existing page CSS enabled until the incoming stylesheet loads.
    let targetLink = Array.from(document.querySelectorAll('link[data-dynamic-css="true"]')).find(
      (link) => link.getAttribute('href') === targetCss
    );
    let createdNew = false;

    if (!targetLink) {
      targetLink = document.createElement('link');
      targetLink.rel = 'stylesheet';
      targetLink.href = targetCss;
      targetLink.setAttribute('data-dynamic-css', 'true');
      document.head.appendChild(targetLink);
      createdNew = true;
    }

    const activateTarget = (status) => {
      if (cancelled) return;
      targetLink.dataset.cssStatus = status;
      targetLink.disabled = false;
      disableOtherPageLinks(targetLink);

      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        document.documentElement.dataset.readyPageCss = targetCss;
      });
    };

    if (isLinkReady(targetLink)) {
      targetLink.disabled = false;
      disableOtherPageLinks(targetLink);
      document.documentElement.dataset.readyPageCss = targetCss;
      return;
    }

    // Clear readiness marker while targetCss is still downloading so PaintTransition waits.
    if (document.documentElement.dataset.readyPageCss === targetCss) {
      delete document.documentElement.dataset.readyPageCss;
    }

    const onLoad = () => activateTarget('loaded');
    const onError = () => activateTarget('error');
    targetLink.addEventListener('load', onLoad, { once: true });
    targetLink.addEventListener('error', onError, { once: true });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      targetLink.removeEventListener('load', onLoad);
      targetLink.removeEventListener('error', onError);
      // Remove an unfinished link if navigation moved away before it ever loaded.
      if (createdNew && !isLinkReady(targetLink)) {
        targetLink.remove();
      }
    };
  }, [pathname, targetCss, ssrCss]);

  if (!ssrCss) return null;

  // Render on initial SSR so the server-rendered HTML includes the page stylesheet immediately.
  return <link id="ssr-page-style" rel="stylesheet" href={ssrCss} />;
}
