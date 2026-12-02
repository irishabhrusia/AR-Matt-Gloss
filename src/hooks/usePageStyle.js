'use client';

/**
 * usePageStyle is maintained for backward compatibility.
 * Route stylesheets are centrally managed without FOUC by PageStyleManager.
 */
export function usePageStyle() {
  // No-op: PageStyleManager handles double-buffered SSR and client stylesheet swaps.
}
