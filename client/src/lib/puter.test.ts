import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Each test gets a fresh module so the module-level singleton is reset.
describe('getPuter', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    delete (window as any).puter;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves immediately when window.puter already exists', async () => {
    (window as any).puter = { auth: { isSignedIn: () => false } };
    const { getPuter } = await import('./puter');
    const result = await getPuter();
    expect(result).toBe((window as any).puter);
  });

  it('polls and resolves once window.puter becomes available', async () => {
    const { getPuter } = await import('./puter');
    const promise = getPuter();

    // Simulate SDK loading after 300 ms
    await vi.advanceTimersByTimeAsync(200);
    (window as any).puter = { auth: {} };
    await vi.advanceTimersByTimeAsync(200); // one more poll tick picks it up

    const result = await promise;
    expect(result).toBe((window as any).puter);
  });

  it('rejects after 15 seconds if puter never loads', async () => {
    const { getPuter } = await import('./puter');
    const promise = getPuter();
    // Attach a no-op handler immediately so Node doesn't flag this as an
    // unhandled rejection while fake timers are advancing.
    promise.catch(() => {});

    await vi.advanceTimersByTimeAsync(15_100);

    await expect(promise).rejects.toThrow(
      'Puter.js failed to load. Please refresh the page.',
    );
  });

  it('returns the same promise on repeated calls (singleton)', async () => {
    (window as any).puter = { auth: {} };
    const { getPuter } = await import('./puter');
    const p1 = getPuter();
    const p2 = getPuter();
    expect(p1).toBe(p2);
  });

  it('does not start a new polling loop on the second call', async () => {
    const { getPuter } = await import('./puter');

    const p1 = getPuter();
    const p2 = getPuter();

    (window as any).puter = { auth: {} };
    await vi.advanceTimersByTimeAsync(200);

    // Both promises resolve to the same value
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toBe(r2);
    expect(r1).toBe((window as any).puter);
  });
});
