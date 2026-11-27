'use client';
import { useEffect } from 'react';

/**
 * usePageStyle is maintained for backward compatibility.
 * Route stylesheets are centrally and instantaneously managed by PageStyleManager.
 */
export function usePageStyle(cssPath) {
  useEffect(() => {
    if (!cssPath || typeof document === 'undefined') return;

    let link = document.getElementById('active-page-style');
    if (!link) {
      link = document.createElement('link');
      link.id = 'active-page-style';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }

    const cleanPath = cssPath.split('?')[0];
    const currentHref = link.getAttribute('href') || '';
    if (currentHref !== cssPath && currentHref !== cleanPath) {
      link.setAttribute('href', cssPath);
    }

    // Clean up any other /assets/css/ stylesheets that might have lingered
    const allLinks = document.head.querySelectorAll('link[rel="stylesheet"], link[data-precedence]');
    allLinks.forEach((l) => {
      const h = l.getAttribute('href') || '';
      if (h.includes('/assets/css/') && l !== link) {
        l.remove();
      }
    });
  }, [cssPath]);
}
