# heavymath_ui

> **Git policy — never auto-commit or auto-push.** Run `git commit`, `git push`,
> or publish only when the user explicitly asks in that turn. Stay on the
> current branch.

Heavymath's UI (a prediction market: markets, predictions, dealer tools,
discussion, articles, wallet dialogs) for its web and React Native apps, from
one source. Presentation only: the logic is `@sudobility/heavymath_lib`. Conventions shared by every product `_ui` library:
`~/projects/ui/docs/product-ui-conventions.md`
(`node ~/projects/ui/scripts/check-product-ui.mjs .` checks them).

- **Import UI only from `@sudobility/ui` subpaths.** No `react-dom`,
  `react-native`, platform packages, DOM elements, `window`/`navigator`,
  routers, i18n or DI; lint enforces it. The contract
  types (`~/projects/ui/src/<subpath>/contract.ts`) are what both platforms
  accept, so a typecheck here is the check for both. Need something the
  contract lacks? Add it to `@sudobility/components` and
  `@sudobility/components-rn` and regenerate the contract in `ui`.
- **Host services come through `HeavymathUiProvider`** (`src/host.tsx`):
  `texts` (English defaults in `src/texts.ts`; the app maps its i18n onto
  them — group = first segment of the app's key, rest camel-cased,
  `{{x}}` → `{x}`), `icons` (names in `src/icons.tsx`: the ten sports plus
  the wallet-menu and chrome icons), `href`/`navigate` (paths are
  app-relative, **without** a language prefix — the host adds it), and
  `notify`. Components read `useTexts()`, `useIcon()`/`<Icon>`,
  `useNavigation()` and `useNotify()`; never hard-code a user-facing string.
- **Presentation only.** Nothing here fetches, reads a chain or holds
  business state: no `wagmi`, `viem`, `@tanstack/react-query`, `fetch` or
  indexer-client hooks in `src`. Heavymath's logic layer (config, types,
  formatting/encoding helpers, the EVM client, `AuthProvider`,
  `IndexerProvider`, `SiweAuthGate`, every hook) is
  `@sudobility/heavymath_lib` (`~/projects/heavymath_lib`). From it this
  library imports **types and pure helpers only** (`formatUSDC`,
  `encodeOracleId`, `CATEGORIES`, `AuthStatus`, `getNow`, ...), never a hook
  or a provider.
- **Data and actions are props.** A component that needs data or a
  transaction takes it as props whose type is what a lib hook returns; the
  app (a thin container) calls the hook:

  | Component | Props | Lib hook |
  | --- | --- | --- |
  | `GameMarketsSection` | `markets`, `isLoading`, `isPolling`, `dealer`, `onMarketCreated` | `useGameMarketsSection(sportCode, gameId)` |
  | `InlineCreateMarketForm` | `dealer`, `onMarketCreated` | `useGameMarketForm(sportCode, gameId, onPollingChange)` |
  | `LeagueMarketsSection` | `markets`, `isLoading`, `dealer` | `useLeagueMarkets` + `useDealerMarketForm(sportCode)` |
  | `TeamMarketsSection`, `TournamentMarketForm`, `TeamTournamentMarketForm` | `dealer` | `useDealerMarketForm(sportCode)` |
  | `SportPredictionCard` | `onClaimWinnings`, `isClaimingWinnings`, `onClaimRefund`, `isClaimingRefund` | `useClaimWinningsWithToast`, `useClaimRefundWithToast` (one pair per card) |
  | `DiscussionSection` | all of `DiscussionSectionData` | `useDiscussionSection(client, subject)` |
  | `WalletConnectionModal` | `wallet` | `useWalletConnection()` |
  | `DealerNFTList` | `permissions` | `useDealerNFTPermissions(tokenIds)` |
  | `UpcomingGamesWidget` | `sportCounts`, `isLoading` | `useDealerMarketCountsBySport(client, address)` |
  | `WritingsSection` | `articles`, `isLoading` | `useWritings({ lang, articles, baseUrl })` |

  A new component follows the same split: add the hook to `heavymath_lib`,
  type the props with what it returns.
- **Toast texts are not here.** The transaction toasts, the two contract
  error texts and the SIWE statement belong to the lib's
  `HeavymathLibProvider`; this library's `texts` has no `toast` or `auth`
  group.
- **No per-platform code.** There is no `src/platform/`, `src/native/` or
  `src/web/`. The wallet screens (`WalletConnectScreen`,
  `WalletVerifyScreen`, `WalletIcon`, `WalletDropdownMenu`) and the wallet
  detection (`detectWalletEnvironment()`: the browser's extensions and
  built-in wallet on the web; "none" on React Native unless the app calls
  `setWalletEnvironmentDetector`) come from `@sudobility/ui/components/web3`
  (`@sudobility/components/web3` on the web,
  `@sudobility/components-rn/web3` on React Native). A new difference
  between the platforms is first a `UI_PLATFORM` branch or a contract
  component; a pair under `src/platform/` is the last resort (conventions).

  Markdown is the contract's `Markdown`
  (`variant='comment' | 'preview' | 'article'`; its own parser, no peer):
  comments and previews are user content, so raw HTML in them is shown as
  text; an article (the app's own files) keeps its HTML through the
  component's allow-list sanitiser. The web app's Tailwind build needs
  `@tailwindcss/typography` for the `prose` classes. The comment field is
  the contract's `TextArea unstyled` (the `<textarea>` / `TextInput` alone,
  `className` is its whole look, no counter of its own — the composer draws
  one) with `onKeyDown` for Cmd/Ctrl+Enter.
- Device differences that fit in one file branch on `UI_PLATFORM`
  (`AnimatedCollapse`, `DeadlineField`, `DealerNFTList`,
  `discussion/CommentComposer`: the field's class — resizable with a focus
  ring in a browser, a minimum height on React Native — and
  `market/PercentTrack`: the slider's track on the contract's `DragSurface`
  + `Box onResize`/`dynamicStyle`, with the thumb placed in points on React
  Native).
- Colours are the theme's semantic classes (`text-foreground`,
  `text-muted-foreground`, `bg-card`, `border-border`, `text-primary`,
  `text-success`, `text-warning`, `text-destructive`). Two deliberate
  exceptions, both data colours with no theme token: the per-sport colours in
  `market/SportPredictionCard.tsx` and the address-derived avatar hue in
  `common/avatarColors.ts`.
- Class names must be complete literals (Tailwind scans `dist` on the web,
  `src` on React Native). On React Native `flex` is a column: write
  `flex flex-row` for rows; there is no CSS grid.
- Source lives in `src/<area>/` (`common`, `market`, `sports`, `dealer`,
  `discussion`, `writings`, `wallet`), re-exported from
  `src/index.ts`. Tests live in `tests/<area>.test.tsx` and render through
  `tests/render.tsx`'s `renderWithHost`.
- Build is plain `tsc` + `scripts/fix-esm-imports.mjs` (`bun run build`).
- Peers: `@sudobility/heavymath_lib` (types and pure helpers) and
  `@sudobility/heavymath_indexer_client` (types). `wagmi`, `viem` and
  `@tanstack/react-query` are dev dependencies only: the lib's root needs
  them to load in the tests; an app gets them as the lib's peers.
- No optional peers: nothing here imports `react-dom`, `react-native` or a
  platform package. (The web app needs `@heroicons/react`, a peer of
  `@sudobility/components`, for the wallet menu.)
- Before a release, test against sibling working trees with
  `~/projects/ui/scripts/dev-sync.sh ../heavymath_lib,. ../heavymath_app`
  (and `../heavymath_lib .` after changing the lib). Never copy a
  dev-sync script into this repo. `bun install` needs a GitHub Packages token
  (`read:packages`) in `~/.npmrc`.

    bun run test:unit   # vitest (never `bun test`)
    bun run verify      # typecheck + lint + test:unit + format:check + build
