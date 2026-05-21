import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('returns an empty string when called with no arguments', () => {
    expect(cn()).toBe('');
  });

  it('joins multiple class strings', () => {
    expect(cn('foo', 'bar', 'baz')).toBe('foo bar baz');
  });

  it('filters out falsy values', () => {
    expect(cn('a', false, undefined, null, 0 as any, 'b')).toBe('a b');
  });

  it('resolves conflicting Tailwind utilities — last one wins', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    expect(cn('mt-2', 'mt-0')).toBe('mt-0');
  });

  it('handles object syntax — only truthy keys are included', () => {
    expect(cn({ 'font-bold': true, italic: false, underline: true })).toBe(
      'font-bold underline',
    );
  });

  it('handles array syntax', () => {
    expect(cn(['a', 'b'], 'c')).toBe('a b c');
  });

  it('handles nested arrays', () => {
    expect(cn([['a', 'b'], 'c'])).toBe('a b c');
  });

  it('merges complex conditional Tailwind classes correctly', () => {
    const isActive = true;
    const isDisabled = false;
    const result = cn(
      'rounded px-4 py-2',
      isActive && 'bg-blue-500 text-white',
      isDisabled && 'opacity-50 cursor-not-allowed',
    );
    expect(result).toBe('rounded px-4 py-2 bg-blue-500 text-white');
  });
});
