'use client';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useEffect, useRef } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const warmedStylesheets = new Set();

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

  if (clean.startsWith('/services/')) {
    const slug = clean.split('/')[2];
    if (slug) return `/assets/css/${slug}.css`;
  }

  if (clean.startsWith('/admin')) {
    return '/assets/css/admin.css';
  }

  return '/assets/css/home.css';
}

export function warmStylesheetForPath(pathname) {
  if (typeof document === 'undefined') return;
  const css = getStylesheetForPath(pathname);
  if (!css || warmedStylesheets.has(css)) return;
  warmedStylesheets.add(css);

  const already = Array.from(document.head.querySelectorAll('link[rel="stylesheet"], link[rel="prefetch"]')).some(
    (link) => link.getAttribute('href') === css
  );
  if (already) return;

  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'style';
  link.href = css;
  document.head.appendChild(link);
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
  const activeTargetRef = useRef(targetCss);
  activeTargetRef.current = targetCss;

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') return;

    let cancelled = false;
    let pollId = 0;

    const disableOtherPageLinks = (activeLink) => {
      const links = document.querySelectorAll('link[rel="stylesheet"], link[data-precedence]');

      links.forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (!href.includes('/assets/css/')) return;

        if (link === activeLink) {
          link.disabled = false;
          return;
        }

        if (link.id === 'ssr-page-style' || link.getAttribute('data-dynamic-css') === 'true') {
          link.disabled = true;
          return;
        }

        link.remove();
      });
    };

    const waitForLinkReady = (link, onReady) => {
      const finish = (status) => {
        if (cancelled || activeTargetRef.current !== targetCss) return;
        if (pollId) {
          window.clearInterval(pollId);
          pollId = 0;
        }
        onReady(status);
      };

      if (isLinkReady(link)) {
        finish(link.dataset.cssStatus || 'loaded');
        return () => {};
      }

      if (document.documentElement.dataset.readyPageCss === targetCss) {
        delete document.documentElement.dataset.readyPageCss;
      }

      const onLoad = () => finish('loaded');
      const onError = () => finish('error');
      link.addEventListener('load', onLoad, { once: true });
      link.addEventListener('error', onError, { once: true });

      let ticks = 0;
      pollId = window.setInterval(() => {
        ticks += 1;
        if (isLinkReady(link)) {
          finish(link.dataset.cssStatus || 'loaded');
        } else if (ticks >= 100) {
          finish('error');
        }
      }, 25);

      return () => {
        if (pollId) {
          window.clearInterval(pollId);
          pollId = 0;
        }
        link.removeEventListener('load', onLoad);
        link.removeEventListener('error', onError);
      };
    };

    if (!targetCss) {
      disableOtherPageLinks(null);
      document.documentElement.dataset.readyPageCss = '';
      return;
    }

    warmedStylesheets.add(targetCss);

    // Reuse #ssr-page-style created in <head> on boot OR an existing dynamic <link> in <head>
    const ssrLink = document.getElementById('ssr-page-style');
    let targetLink =
      ssrLink && ssrLink.getAttribute('href') === targetCss
        ? ssrLink
        : Array.from(document.head.querySelectorAll('link[data-dynamic-css="true"]')).find(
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

    if (isLinkReady(targetLink)) {
      targetLink.disabled = false;
      disableOtherPageLinks(targetLink);
      document.documentElement.dataset.readyPageCss = targetCss;
      document.documentElement.classList.remove('ar-css-pending');
      return;
    }

    const stopWait = waitForLinkReady(targetLink, (status) => {
      targetLink.dataset.cssStatus = status;
      targetLink.disabled = false;
      disableOtherPageLinks(targetLink);
      document.documentElement.dataset.readyPageCss = targetCss;
      document.documentElement.classList.remove('ar-css-pending');
    });

    return () => {
      cancelled = true;
      stopWait();
      if (createdNew && !isLinkReady(targetLink)) {
        targetLink.remove();
      }
    };
  }, [pathname, targetCss]);

  return null;
}
