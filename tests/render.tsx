import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { HeavymathUiProvider, type HeavymathUiHost } from '../src';

/**
 * Renders inside the provider, as a host app would. The provider is RTL's
 * `wrapper`, so `rerender` keeps it (and the component's state).
 */
export function renderWithHost(
  ui: ReactElement,
  host: HeavymathUiHost = {},
  options?: Omit<RenderOptions, 'wrapper'>
) {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <HeavymathUiProvider {...host}>{children}</HeavymathUiProvider>
  );
  return render(ui, { ...options, wrapper: Wrapper });
}
