# @sudobility/heavymath_ui

The UI of the **Heavymath** prediction-market apps — markets, predictions,
dealer tools, discussion, articles and the wallet dialogs — written once for
the web and React Native on [`@sudobility/ui`](../ui). Presentation only:
components take data and callbacks as props. The logic (configuration,
providers, wagmi/react-query hooks) is
[`@sudobility/heavymath_lib`](../heavymath_lib), whose hooks return exactly
the props these components take.

- **Package:** `@sudobility/heavymath_ui` (GitHub Packages), ESM, `dist/` for
  the web and `src/` through the `react-native` export condition.
- **License:** BUSL-1.1

## Using it in an app

```tsx
import {
  initHeavymathLib,
  setContractAddresses,
  AuthProvider,
  IndexerProvider,
  HeavymathLibProvider,
  SiweAuthGate,
  useGameMarketsSection,
} from '@sudobility/heavymath_lib';
import { HeavymathUiProvider, GameMarketsSection } from '@sudobility/heavymath_ui';

initHeavymathLib({ name: 'Heavymath', indexerUrl, defaultChainId });
setContractAddresses(chainId, addresses);

<AuthProvider storage={window.localStorage}>
  <IndexerProvider networkClient={networkClient}>
    <HeavymathLibProvider texts={translatedTexts} notify={notify}>
      <HeavymathUiProvider
        texts={translatedTexts} // optional; English defaults in src/texts.ts
        icons={icons} // optional; names in src/icons.tsx
        href={path => `/${lang}${path}`}
        navigate={path => navigate(`/${lang}${path}`)}
        notify={notify}
      >
        <SiweAuthGate domain={location.hostname} origin={location.origin}>
          <Game />
        </SiweAuthGate>
      </HeavymathUiProvider>
    </HeavymathLibProvider>
  </IndexerProvider>
</AuthProvider>;

// A container: the lib's hook, this library's view.
function Game() {
  const section = useGameMarketsSection(sportCode, gameId);
  return <GameMarketsSection {...game} {...section} />;
}
```

Which hook feeds which component is listed in `CLAUDE.md`. The app also
provides wagmi's `WagmiProvider`, a react-query `QueryClientProvider` and the
`@sudobility/ui` platform setup (see that package's README).

Peer dependencies: `react`, `@sudobility/ui`, `@sudobility/types`,
`@sudobility/heavymath_lib` (types and pure helpers),
`@sudobility/heavymath_indexer_client` (types). No platform peers: the
wallet screens come from `@sudobility/ui/components/web3`. Comments and articles are drawn by `@sudobility/ui`'s
`Markdown`; the web app's Tailwind build needs `@tailwindcss/typography`.

## Layout

```
src/host.tsx, texts.ts, icons.tsx   host services (texts, icons, navigation, toasts)
src/common  market  sports  dealer  discussion  writings  wallet   components
tests/                              vitest + Testing Library
```

## Scripts

```bash
bun install            # needs a GitHub Packages token (read:packages) in ~/.npmrc
bun run build          # tsc -> dist/, then fix ESM import paths
bun run typecheck
bun run lint
bun run format         # format:check to verify
bun run test:unit      # vitest (never `bun test`)
bun run verify         # format:check + typecheck + lint + test:unit + build
```

See `CLAUDE.md` for the conventions.
