import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

// ─── helper component ──────────────────────────────────────────────────────

function ThemeConsumer() {
  const { theme, toggleTheme, switchable } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="switchable">{String(switchable)}</span>
      {toggleTheme && <button onClick={toggleTheme}>Toggle</button>}
    </div>
  );
}

// ─── setup / teardown ─────────────────────────────────────────────────────

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
});

afterEach(() => {
  document.documentElement.className = '';
});

// ─── ThemeProvider ────────────────────────────────────────────────────────

describe('ThemeProvider', () => {
  describe('initial theme resolution', () => {
    it('defaults to "light" when no prop and no stored value', () => {
      render(
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(screen.getByTestId('theme').textContent).toBe('light');
    });

    it('applies the defaultTheme prop', () => {
      render(
        <ThemeProvider defaultTheme="dark">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(screen.getByTestId('theme').textContent).toBe('dark');
    });

    it('reads stored theme from localStorage when switchable=true', () => {
      localStorage.setItem('theme', 'dark');
      render(
        <ThemeProvider switchable>
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(screen.getByTestId('theme').textContent).toBe('dark');
    });

    it('ignores localStorage when switchable=false', () => {
      localStorage.setItem('theme', 'dark');
      render(
        <ThemeProvider defaultTheme="light">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(screen.getByTestId('theme').textContent).toBe('light');
    });
  });

  describe('DOM class synchronisation', () => {
    it('adds "dark" class to <html> for dark theme', () => {
      render(
        <ThemeProvider defaultTheme="dark">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('removes "dark" class from <html> for light theme', () => {
      document.documentElement.classList.add('dark');
      render(
        <ThemeProvider defaultTheme="light">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('updates the DOM class when the theme toggles', () => {
      render(
        <ThemeProvider switchable defaultTheme="light">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(document.documentElement.classList.contains('dark')).toBe(false);

      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));

      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  describe('toggleTheme', () => {
    it('switches from light to dark', () => {
      render(
        <ThemeProvider switchable defaultTheme="light">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(screen.getByTestId('theme').textContent).toBe('dark');
    });

    it('switches from dark to light', () => {
      render(
        <ThemeProvider switchable defaultTheme="dark">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(screen.getByTestId('theme').textContent).toBe('light');
    });

    it('persists the new theme to localStorage', () => {
      render(
        <ThemeProvider switchable defaultTheme="light">
          <ThemeConsumer />
        </ThemeProvider>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('is undefined (not exposed) when switchable=false', () => {
      render(
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>,
      );
      expect(screen.queryByRole('button', { name: 'Toggle' })).toBeNull();
      expect(screen.getByTestId('switchable').textContent).toBe('false');
    });
  });
});

// ─── useTheme ─────────────────────────────────────────────────────────────

describe('useTheme', () => {
  it('throws a descriptive error when used outside ThemeProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ThemeConsumer />)).toThrow(
      'useTheme must be used within ThemeProvider',
    );
    spy.mockRestore();
  });
});
