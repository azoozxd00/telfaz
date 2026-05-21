import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useComposition } from './useComposition';

function makeCompositionEvent() {
  return {} as React.CompositionEvent<HTMLInputElement>;
}

function makeKeyEvent(key: string, shiftKey = false) {
  return {
    key,
    shiftKey,
    stopPropagation: vi.fn(),
  } as unknown as React.KeyboardEvent<HTMLInputElement>;
}

describe('useComposition', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // ─── initial state ────────────────────────────────────────────────────────

  it('isComposing returns false before any composition event', () => {
    const { result } = renderHook(() => useComposition());
    expect(result.current.isComposing()).toBe(false);
  });

  // ─── compositionStart / compositionEnd ────────────────────────────────────

  it('isComposing returns true after compositionStart', () => {
    const { result } = renderHook(() => useComposition());
    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    expect(result.current.isComposing()).toBe(true);
  });

  it('isComposing returns false after compositionEnd timers flush (Safari double-setTimeout path)', () => {
    const { result } = renderHook(() => useComposition());

    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    act(() => result.current.onCompositionEnd(makeCompositionEvent()));
    act(() => vi.runAllTimers());

    expect(result.current.isComposing()).toBe(false);
  });

  it('remains composing until both setTimeout layers have fired', () => {
    const { result } = renderHook(() => useComposition());

    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    act(() => result.current.onCompositionEnd(makeCompositionEvent()));

    // Only the outer timer fires — inner still pending
    act(() => vi.runOnlyPendingTimers());
    expect(result.current.isComposing()).toBe(true);

    // Now the inner timer fires
    act(() => vi.runAllTimers());
    expect(result.current.isComposing()).toBe(false);
  });

  it('a new compositionStart during pending end timers re-activates composing', () => {
    const { result } = renderHook(() => useComposition());

    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    act(() => result.current.onCompositionEnd(makeCompositionEvent()));

    // Second compositionStart before timers flush
    act(() => result.current.onCompositionStart(makeCompositionEvent()));

    // Even after flushing old timers, composing should still be true
    act(() => vi.runAllTimers());
    expect(result.current.isComposing()).toBe(true);
  });

  // ─── keyDown suppression ──────────────────────────────────────────────────

  it('suppresses Enter (via stopPropagation) while composing', () => {
    const { result } = renderHook(() => useComposition());
    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    const e = makeKeyEvent('Enter');
    act(() => result.current.onKeyDown(e));
    expect(e.stopPropagation).toHaveBeenCalledOnce();
  });

  it('suppresses Escape while composing', () => {
    const { result } = renderHook(() => useComposition());
    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    const e = makeKeyEvent('Escape');
    act(() => result.current.onKeyDown(e));
    expect(e.stopPropagation).toHaveBeenCalledOnce();
  });

  it('does NOT suppress Shift+Enter while composing', () => {
    const { result } = renderHook(() => useComposition());
    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    const e = makeKeyEvent('Enter', true /* shiftKey */);
    act(() => result.current.onKeyDown(e));
    expect(e.stopPropagation).not.toHaveBeenCalled();
  });

  it('does NOT suppress Enter when not composing', () => {
    const { result } = renderHook(() => useComposition());
    const e = makeKeyEvent('Enter');
    act(() => result.current.onKeyDown(e));
    expect(e.stopPropagation).not.toHaveBeenCalled();
  });

  it('does NOT suppress arbitrary keys while composing', () => {
    const { result } = renderHook(() => useComposition());
    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    const e = makeKeyEvent('a');
    act(() => result.current.onKeyDown(e));
    expect(e.stopPropagation).not.toHaveBeenCalled();
  });

  // ─── callback forwarding ──────────────────────────────────────────────────

  it('calls the user-supplied onKeyDown when not composing', () => {
    const handler = vi.fn();
    const { result } = renderHook(() => useComposition({ onKeyDown: handler }));
    const e = makeKeyEvent('Enter');
    act(() => result.current.onKeyDown(e));
    expect(handler).toHaveBeenCalledWith(e);
  });

  it('does NOT call the user-supplied onKeyDown for a suppressed key during composition', () => {
    const handler = vi.fn();
    const { result } = renderHook(() => useComposition({ onKeyDown: handler }));
    act(() => result.current.onCompositionStart(makeCompositionEvent()));
    const e = makeKeyEvent('Enter');
    act(() => result.current.onKeyDown(e));
    expect(handler).not.toHaveBeenCalled();
  });

  it('calls the user-supplied onCompositionStart callback', () => {
    const handler = vi.fn();
    const { result } = renderHook(() =>
      useComposition({ onCompositionStart: handler }),
    );
    const e = makeCompositionEvent();
    act(() => result.current.onCompositionStart(e));
    expect(handler).toHaveBeenCalledWith(e);
  });

  it('calls the user-supplied onCompositionEnd callback', () => {
    const handler = vi.fn();
    const { result } = renderHook(() =>
      useComposition({ onCompositionEnd: handler }),
    );
    const e = makeCompositionEvent();
    act(() => result.current.onCompositionEnd(e));
    expect(handler).toHaveBeenCalledWith(e);
  });
});
