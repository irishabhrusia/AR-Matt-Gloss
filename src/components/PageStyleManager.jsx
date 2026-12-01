'use client';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useEffect } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function getStylesheetForPath(pathname) {
  if (!pathname || pathname === '/' || pathname === '/index.html') {
    return '/assets/css/home.css';
  }

  const clean = pathname.replace(/\/$/, '');

  if (clean === '/services') return '/assets/css/services.css';
  if (clean === '/portfolio') return '/assets/css/portfolio.css';
  if (clean === '/testimonials') return '/assets/css/testimonials.css';
  if (clean === '/contact') return '/assets/css/contact.css';

  if (clean.includes('/services/interior-painting')) return '/assets/css/interior-painting.css';
  if (clean.includes('/services/exterior-painting')) return '/assets/css/exterior-painting.css';
  if (clean.includes('/services/limewash-specialist')) return '/assets/css/limewash-specialist.css';
  if (clean.includes('/services/decorative-finishes')) return '/assets/css/decorative-finishes.css';
  if (clean.includes('/services/cabinet-refinishing')) return '/assets/css/cabinet-refinishing.css';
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

export function PageStyleManager() {
  const pathname = usePathname();
  const targetCss = getStylesheetForPath(pathname);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') return;

    if (!targetCss) {
      // On admin or non-styled routes, remove all public page stylesheets
      document.getElementById('active-page-style')?.remove();
      const allPageLinks = document.head.querySelectorAll('link[rel="stylesheet"], link[data-precedence]');
      allPageLinks.forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (href.includes('/assets/css/')) {
          link.remove();
        }
      });
      return;
    }

    // 1. Ensure our single controlled <link id="active-page-style"> points to targetCss
    let activeLink = document.getElementById('active-page-style');
    if (!activeLink) {
      activeLink = document.createElement('link');
      activeLink.id = 'active-page-style';
      activeLink.rel = 'stylesheet';
      document.head.appendChild(activeLink);
    }

    if (activeLink.getAttribute('href') !== targetCss) {
      activeLink.setAttribute('href', targetCss);
    }

    // 2. Remove ANY OTHER /assets/css/ stylesheets or React-hoisted links
    const allLinks = document.head.querySelectorAll('link[rel="stylesheet"], link[data-precedence]');
    allLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (href.includes('/assets/css/') && link !== activeLink) {
        link.remove();
      }
    });
  }, [pathname, targetCss]);

  if (!targetCss) return null;

  // Render on initial SSR so the server-rendered HTML has the stylesheet right away
  return <link id="active-page-style" rel="stylesheet" href={targetCss} />;
}
