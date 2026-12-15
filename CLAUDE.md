# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

FinWise — a personal finance / expense tracker built with React Native (bare CLI, not Expo).
The app lives in `src/ExpenseTracker/`. `src/StoryExample/` is an unrelated side experiment
(story viewer) that is not mounted by default. See `FEATURES.md` for what each screen does and
what is still mock/UI-only.

The app talks to a separate backend (not in this repo) at `http://localhost:3000/`
(`src/ExpenseTracker/networking/config/environment.ts`). The iOS simulator reaches it via
localhost; an Android emulator needs `adb reverse tcp:3000 tcp:3000` or `10.0.2.2`.

## Commands

```bash
npm start                 # Metro bundler
npm run ios               # build + run on iOS simulator
npm run android           # build + run on Android emulator
cd ios && bundle exec pod install   # after adding/updating native deps
npx tsc --noEmit          # type-check (no script for it)
npm run lint              # eslint
npm test                  # jest (only a default smoke test exists)
```

Node >= 22.11. After changing `babel.config.js` restart Metro with `npm start -- --reset-cache`.

## Stack

- React Native 0.85, React 19, TypeScript
- Navigation: `@react-navigation` v7 (native-stack + bottom-tabs)
- Server state: `@tanstack/react-query` v5
- Client state: `zustand` (`context/useTransactionStore.tsx`, exported as `useExpenseStore`)
- Forms: `react-hook-form` + `zod` v4 via `@hookform/resolvers/zod`
- Secure storage: `react-native-keychain`, wrapped by `utilities/SecureStorage.ts` (`getItem` / `setItem` / `removeItem`) — use the wrapper, not Keychain directly
- Charts: `react-native-gifted-charts`; animation: `react-native-reanimated` v4 + `react-native-worklets`
- Biometrics: `react-native-biometrics`

## Layout (`src/ExpenseTracker/`)

```
feature/<Feature>/        # one folder per screen area
  screens/                # screen components (default export)
  components/             # feature-local components
  hooks/                  # feature-local react-query hooks
  types/
components/               # shared UI: Screen, FormField, CategoriesDropdown, TransactionCard, Modals/
hooks/                    # shared query/mutation hooks (useCategories, useSummary, useAddTransaction)
networking/
  CustomFetch.ts          # fetch wrapper: auth header, JSON parsing, 401 → refresh → retry
  endpoints.ts            # all API URLs
  config/TokenManager.ts  # access/refresh tokens in memory + Keychain (via SecureStorage)
  services/*Service.ts    # one async function per API call
navigator/                # ExpenseNavigator.tsx (all stacks) + types.tsx (param lists)
context/                  # zustand store
types/                    # shared types (Account, AccountType, TransactionType, TransactionPeriod)
utilities/                # Colors, GlobalStyles, SecureStorage, Constants (WINDOW_WIDTH/HEIGHT), helpers
data/                     # legacy mock data (still used by savings screens)
```

## Conventions

- **Data flow:** screen → hook in `hooks/` or `feature/*/hooks/` (react-query) → function in
  `networking/services/` → `CustomFetch(endpoints.x, {...})`. Don't call `fetch` directly.
- **Adding an endpoint:** add the URL to `endpoints.ts`, a service function, then a
  `useQuery`/`useMutation` hook. Mutations that change transactions must invalidate
  `['transactions']`, `['summary']` and `['transactions-summary']` (see `useAddTransaction.ts`).
- **Query keys in use:** `categories`, `summary`, `transactions`, `transactions-summary`,
  `search-transactions`.
- **Auth/session state** lives in the zustand store: `user`, `accounts`, `firstTime`,
  `initialLoad`. `login(data)` persists user + tokens; `logout()` clears them. The navigator
  switches between `BoardingStack` and `BottomTabs` based on `user`.
- **Navigation:** every new screen needs an entry in the right param list in
  `navigator/types.tsx` and a `<Stack.Screen>` in `ExpenseNavigator.tsx`. `headerShown: false`
  everywhere; screens wrap content in the shared `Screen` component for the header.
- **Forms:** define a zod schema next to the screen, `useForm({ resolver: zodResolver(schema) })`,
  and render inputs through `<Controller>` + `FormField` (`fieldType`: `TextInput`,
  `NumberInput`, `TextArea`, `Date`, `Dropdown`).
- **Styling:** inline styles using theme-aware hooks — inside every component call
  `const Colors = useColors();` and `const GlobalStyles = useGlobalStyles();` (from
  `utilities/Colors` / `utilities/GlobalStyles`), then use `Colors.HoneyDew`,
  `GlobalStyles.textMedium15`, etc. Sizes relative to `WINDOW_WIDTH` / `WINDOW_HEIGHT`.
  No styling library.
- **Dark mode:** the theme lives in `context/useThemeStore.ts` (`theme`, `toggleTheme`, saved via
  `SecureStorage`; toggle is in Profile). Add new colours to both `palette.light` and
  `palette.dark` in `utilities/Colors.tsx`. Don't hardcode `'white'`/`'black'`, and don't put
  `Colors` in a module-level `StyleSheet.create` — build styles inside the component
  (see `StatusModal.tsx`'s `makeStyles` + `useMemo`). GlobalStyles text styles include a colour,
  so put any custom `color` *after* the `...GlobalStyles.x` spread.
- **Enums:** use `AccountType`, `TransactionType`, `TransactionPeriod` from `types/Account.ts`
  rather than string literals.

## Gotchas

- Zod: `.nullable()` rejects `undefined`. Objects coming from the API (e.g. accounts in
  `user.accounts`) may omit fields, so use `.nullish()` / `.optional()` for fields the form
  doesn't actually need.
- The `Account` type declares `initialBalance` / `balance` as required, but the API doesn't
  always return them.
- `CustomFetch` detects token expiry by `jsonResponse.statusCode == 401` (body, not HTTP status)
  and throws the parsed error body on non-2xx responses.
- Some screens still reference removed store fields/actions (`expenses`, `initialize`,
  `addNewCategory`) — check the store before relying on them.
- Savings screens and settings sub-screens (except Password Settings) are UI-only with mock data.
- There's lots of `console.log` debugging and commented-out code; leave unrelated code alone
  unless asked to clean it up.
- `babel.config.js` must keep `react-native-reanimated/plugin` (it must stay in the plugins list).
