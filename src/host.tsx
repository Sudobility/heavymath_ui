/**
 * The one place a host app plugs into this library: texts, icons,
 * navigation and toasts. Mount `HeavymathUiProvider` once near the app root
 * (web and React Native alike); every part is optional. Domain actions
 * (`onDelete`, `onSave`, ...) stay ordinary component props.
 */
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { InfoType } from '@sudobility/types';
import type { UiPointerEvent } from '@sudobility/ui/components';
import {
  DEFAULT_HEAVYMATH_ICONS,
  type IconComponent,
  type HeavymathIconName,
} from './icons';
import {
  mergeTexts,
  type HeavymathTexts,
  type HeavymathTextsOverride,
} from './texts';

/** Same shape as `getInfoService().show` from `@sudobility/di`. */
export type NotifyFn = (
  title: string,
  message: string,
  type: InfoType,
  durationMs?: number
) => void;

export interface HeavymathUiHost {
  /** Overrides for any of the English texts, usually from the app's i18n. */
  texts?: HeavymathTextsOverride;
  /** The app's own icons; names left out use the library's defaults. */
  icons?: Partial<Record<HeavymathIconName, IconComponent>>;
  /** The `href` for an app path (e.g. with a language prefix). Default: the path. */
  href?: (path: string) => string;
  /** Goes to an app path (React Router on the web, React Navigation on RN). */
  navigate?: (path: string) => void;
  /** Shows a toast. Default: nothing. */
  notify?: NotifyFn;
}

interface HostValue {
  texts: HeavymathTexts;
  icons: Record<HeavymathIconName, IconComponent>;
  href: (path: string) => string;
  navigate?: (path: string) => void;
  notify: NotifyFn;
}

const noop: NotifyFn = () => {};
const identity = (path: string) => path;

const HostContext = createContext<HostValue>({
  texts: mergeTexts(undefined),
  icons: DEFAULT_HEAVYMATH_ICONS,
  href: identity,
  notify: noop,
});

export function HeavymathUiProvider({
  children,
  texts,
  icons,
  href,
  navigate,
  notify,
}: HeavymathUiHost & { children: ReactNode }) {
  const value = useMemo<HostValue>(
    () => ({
      texts: mergeTexts(texts),
      icons: { ...DEFAULT_HEAVYMATH_ICONS, ...icons },
      href: href ?? identity,
      navigate,
      notify: notify ?? noop,
    }),
    [texts, icons, href, navigate, notify]
  );
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>;
}

/** All texts, defaults merged with the host's overrides. */
export function useTexts(): HeavymathTexts {
  return useContext(HostContext).texts;
}

/** The icon component for a name. */
export function useIcon(name: HeavymathIconName): IconComponent {
  return useContext(HostContext).icons[name];
}

/** Draws a named icon. */
export function Icon({
  name,
  ...props
}: { name: HeavymathIconName } & React.ComponentProps<IconComponent>) {
  const Component = useIcon(name);
  return <Component {...props} />;
}

/** The host's toast function (a no-op without one). */
export function useNotify(): NotifyFn {
  return useContext(HostContext).notify;
}

/**
 * Links without a router: `href(path)` for a link's `href`, `go(path, e)` for
 * its press. A modified click (new tab or window) is left to the link itself.
 */
export function useNavigation() {
  const { href, navigate } = useContext(HostContext);
  return useMemo(
    () => ({
      href,
      canNavigate: Boolean(navigate),
      go: (path: string, e?: UiPointerEvent) => {
        if (!navigate) return;
        if (
          e &&
          (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0)
        ) {
          return;
        }
        e?.preventDefault();
        navigate(path);
      },
    }),
    [href, navigate]
  );
}
