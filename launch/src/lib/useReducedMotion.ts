'use client';

import { useCallback, useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Tracks the OS "reduce motion" setting.
 *
 * Read through useSyncExternalStore rather than an effect writing to state:
 * the media query is external, mutable data, and this is the hook React
 * provides for exactly that. It also means the value is correct on the very
 * first client render instead of flipping one frame later.
 *
 * The server snapshot is `false`, so the markup Next renders is the animated
 * one; a viewer who has asked for reduced motion corrects to the still version
 * as soon as it hydrates. The ceremony never removes information when this is
 * on - the countdown still counts, it simply stops flying around.
 */
export function useReducedMotion(): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia(QUERY);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}
