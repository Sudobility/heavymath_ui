import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  DEFAULT_HEAVYMATH_TEXTS,
  HeavymathUiProvider,
  fill,
  mergeTexts,
  plural,
  useNavigation,
  useTexts,
  type HeavymathUiHost,
} from '../src';

const wrap =
  (host: HeavymathUiHost) =>
  ({ children }: { children: ReactNode }) => (
    <HeavymathUiProvider {...host}>{children}</HeavymathUiProvider>
  );

describe('texts', () => {
  it('fills placeholders and picks plurals', () => {
    expect(fill('Token #{id}', { id: 7 })).toBe('Token #7');
    expect(fill('{a} {b}', { a: 'x' })).toBe('x {b}');
    const { marketCountOne, marketCountOther } = DEFAULT_HEAVYMATH_TEXTS.dealer;
    expect(plural(1, marketCountOne, marketCountOther)).toBe('1 market');
    expect(plural(5, marketCountOne, marketCountOther)).toBe('5 markets');
  });

  it('merges a host override with the English defaults', () => {
    const merged = mergeTexts({ status: { active: 'Aktiv' } });
    expect(merged.status.active).toBe('Aktiv');
    expect(merged.status.locked).toBe(DEFAULT_HEAVYMATH_TEXTS.status.locked);
    expect(merged.wallet).toBe(DEFAULT_HEAVYMATH_TEXTS.wallet);
  });

  it('reaches components through the provider', () => {
    const { result } = renderHook(() => useTexts(), {
      wrapper: wrap({ texts: { discussion: { reply: 'Antworten' } } }),
    });
    expect(result.current.discussion.reply).toBe('Antworten');
    expect(result.current.discussion.write).toBe('Write');
  });

  it('has a name for every sport', () => {
    expect(Object.keys(DEFAULT_HEAVYMATH_TEXTS.nav).sort()).toEqual(
      [
        'baseball',
        'basketball',
        'f1',
        'handball',
        'hockey',
        'mma',
        'nfl',
        'rugby',
        'soccer',
        'volleyball',
      ].sort()
    );
  });
});

describe('navigation', () => {
  it('uses the host href and navigate', () => {
    const navigate = vi.fn();
    const { result } = renderHook(() => useNavigation(), {
      wrapper: wrap({ href: path => `/en${path}`, navigate }),
    });
    expect(result.current.href('/markets/1')).toBe('/en/markets/1');
    result.current.go('/markets/1');
    expect(navigate).toHaveBeenCalledWith('/markets/1');
  });

  it('does nothing without a host', () => {
    const { result } = renderHook(() => useNavigation());
    expect(result.current.canNavigate).toBe(false);
    expect(() => result.current.go('/x')).not.toThrow();
  });
});
