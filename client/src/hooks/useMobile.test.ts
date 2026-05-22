import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useIsMobile } from './useMobile';

type MQLListener = (e: MediaQueryListEvent) => void;

function mockMatchMedia(initialWidth: number) {
  const listeners: MQLListener[] = [];

  const mql = {
    matches: initialWidth < 768,
    addEventListener: vi.fn((_type: string, cb: MQLListener) =>
      listeners.push(cb),
    ),
    removeEventListener: vi.fn((_type: string, cb: MQLListener) => {
      const idx = listeners.indexOf(cb);
      if (idx !== -1) listeners.splice(idx, 1);
    }),
    // Helper: fire all registered listeners with a new width
    _trigger(newWidth: number) {
      Object.defineProperty(window, 'innerWidth', {
        value: newWidth,
        writable: true,
        configurable: true,
      });
      listeners.forEach(l => l({} as MediaQueryListEvent));
    },
  };

  vi.spyOn(window, 'matchMedia').mockReturnValue(mql as any);
  Object.defineProperty(window, 'innerWidth', {
    value: initialWidth,
    writable: true,
    configurable: true,
  });

  return mql;
}

describe('useIsMobile', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns false for a desktop viewport (1024px)', () => {
    mockMatchMedia(1024);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
  });

  it('returns true for a mobile viewport (375px)', () => {
    mockMatchMedia(375);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
  });

  it('returns true at 767px (one below the breakpoint)', () => {
    mockMatchMedia(767);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
  });

  it('returns false at exactly the breakpoint (768px)', () => {
    mockMatchMedia(768);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
  });

  it('transitions from desktop to mobile when the viewport shrinks', () => {
    const mql = mockMatchMedia(1024);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    act(() => mql._trigger(375));
    expect(result.current).toBe(true);
  });

  it('transitions from mobile to desktop when the viewport grows', () => {
    const mql = mockMatchMedia(375);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);

    act(() => mql._trigger(1024));
    expect(result.current).toBe(false);
  });

  it('removes the media query listener on unmount (no memory leak)', () => {
    const mql = mockMatchMedia(1024);
    const { unmount } = renderHook(() => useIsMobile());
    unmount();
    expect(mql.removeEventListener).toHaveBeenCalledOnce();
  });

  it('registers a listener for the correct media query string', () => {
    mockMatchMedia(1024);
    renderHook(() => useIsMobile());
    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 767px)');
  });
});
