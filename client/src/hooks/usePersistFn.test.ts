import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { usePersistFn } from './usePersistFn';

describe('usePersistFn', () => {
  it('returns a stable function reference across re-renders', () => {
    const { result, rerender } = renderHook(({ fn }) => usePersistFn(fn), {
      initialProps: { fn: () => 'v1' },
    });

    const firstRef = result.current;
    rerender({ fn: () => 'v2' });

    expect(result.current).toBe(firstRef);
  });

  it('always invokes the latest version of the passed function', () => {
    let value = 'v1';
    const { result, rerender } = renderHook(({ fn }) => usePersistFn(fn), {
      initialProps: { fn: () => value },
    });

    expect(result.current()).toBe('v1');

    value = 'v2';
    rerender({ fn: () => value });

    // Reference is the same, but output reflects the updated closure
    expect(result.current()).toBe('v2');
  });

  it('correctly forwards arguments to the underlying function', () => {
    const { result } = renderHook(() =>
      usePersistFn((a: number, b: number) => a + b),
    );
    expect(result.current(3, 4)).toBe(7);
  });

  it('correctly forwards the return value', () => {
    const spy = vi.fn().mockReturnValue('hello');
    const { result } = renderHook(() => usePersistFn(spy));
    expect(result.current()).toBe('hello');
  });

  it('preserves `this` context when called as a method', () => {
    const obj = { name: 'ctx' };
    const { result } = renderHook(() =>
      usePersistFn(function (this: typeof obj) {
        return this.name;
      }),
    );
    expect(result.current.call(obj)).toBe('ctx');
  });

  it('the stable ref calls the updated function after multiple re-renders', () => {
    const spy1 = vi.fn().mockReturnValue(1);
    const spy2 = vi.fn().mockReturnValue(2);
    const spy3 = vi.fn().mockReturnValue(3);

    const { result, rerender } = renderHook(({ fn }) => usePersistFn(fn), {
      initialProps: { fn: spy1 },
    });

    const stableRef = result.current;

    rerender({ fn: spy2 });
    expect(stableRef()).toBe(2);
    expect(spy1).not.toHaveBeenCalled();

    rerender({ fn: spy3 });
    expect(stableRef()).toBe(3);
  });
});
