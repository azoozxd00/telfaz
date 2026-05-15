/**
 * Puter.js Readiness Utility
 *
 * The Puter.js script (https://js.puter.com/v2/) loads asynchronously.
 * The global `puter` object may not exist when React components mount.
 * This helper waits for `window.puter` to become available before resolving.
 */

declare global {
  interface Window {
    puter: any;
  }
}

let puterReadyPromise: Promise<any> | null = null;

/**
 * Returns a promise that resolves with the global `puter` object
 * once the Puter.js SDK has finished loading.
 * Polls every 100ms for up to 15 seconds.
 */
export function getPuter(): Promise<any> {
  if (puterReadyPromise) return puterReadyPromise;

  puterReadyPromise = new Promise((resolve, reject) => {
    // Already loaded
    if (typeof window !== 'undefined' && window.puter) {
      resolve(window.puter);
      return;
    }

    let elapsed = 0;
    const interval = 100;
    const maxWait = 15000;

    const timer = setInterval(() => {
      elapsed += interval;
      if (typeof window !== 'undefined' && window.puter) {
        clearInterval(timer);
        resolve(window.puter);
      } else if (elapsed >= maxWait) {
        clearInterval(timer);
        reject(new Error('Puter.js failed to load. Please refresh the page.'));
      }
    }, interval);
  });

  return puterReadyPromise;
}
