import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from './ErrorBoundary';

// ─── helpers ───────────────────────────────────────────────────────────────

function SafeChild() {
  return <p>All good</p>;
}

function BrokenChild({ message = 'Test explosion' }: { message?: string }) {
  throw new Error(message);
}

// ─── setup / teardown ─────────────────────────────────────────────────────

let errorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  // Suppress React's internal error boundary console output
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  errorSpy.mockRestore();
});

// ─── tests ─────────────────────────────────────────────────────────────────

describe('ErrorBoundary', () => {
  describe('when no error is thrown', () => {
    it('renders children normally', () => {
      render(
        <ErrorBoundary>
          <SafeChild />
        </ErrorBoundary>,
      );
      expect(screen.getByText('All good')).toBeInTheDocument();
    });

    it('does not render the error UI', () => {
      render(
        <ErrorBoundary>
          <SafeChild />
        </ErrorBoundary>,
      );
      expect(
        screen.queryByText('An unexpected error occurred.'),
      ).not.toBeInTheDocument();
    });
  });

  describe('when a child throws', () => {
    it('renders the error heading', () => {
      render(
        <ErrorBoundary>
          <BrokenChild />
        </ErrorBoundary>,
      );
      expect(
        screen.getByText('An unexpected error occurred.'),
      ).toBeInTheDocument();
    });

    it('does not render child content', () => {
      render(
        <ErrorBoundary>
          <BrokenChild />
          <SafeChild />
        </ErrorBoundary>,
      );
      expect(screen.queryByText('All good')).not.toBeInTheDocument();
    });

    it('displays the error stack trace', () => {
      render(
        <ErrorBoundary>
          <BrokenChild message="stack check" />
        </ErrorBoundary>,
      );
      const pre = document.querySelector('pre');
      expect(pre).not.toBeNull();
      expect(pre?.textContent).toContain('stack check');
    });

    it('shows a "Reload Page" button', () => {
      render(
        <ErrorBoundary>
          <BrokenChild />
        </ErrorBoundary>,
      );
      expect(
        screen.getByRole('button', { name: /reload page/i }),
      ).toBeInTheDocument();
    });

    it('calls window.location.reload when the button is clicked', () => {
      const reloadMock = vi.fn();
      Object.defineProperty(window, 'location', {
        value: { ...window.location, reload: reloadMock },
        writable: true,
        configurable: true,
      });

      render(
        <ErrorBoundary>
          <BrokenChild />
        </ErrorBoundary>,
      );

      screen.getByRole('button', { name: /reload page/i }).click();

      expect(reloadMock).toHaveBeenCalledOnce();
    });
  });

  describe('getDerivedStateFromError (static lifecycle)', () => {
    it('captures the thrown error object', () => {
      render(
        <ErrorBoundary>
          <BrokenChild message="captured error" />
        </ErrorBoundary>,
      );
      // The stack trace <pre> contains the error message, proving the error
      // was stored via getDerivedStateFromError
      expect(document.querySelector('pre')?.textContent).toContain(
        'captured error',
      );
    });
  });
});
