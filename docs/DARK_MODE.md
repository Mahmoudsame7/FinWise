# Dark Mode — Learning Notes

How to add dark mode to FinWise when a shared `Colors` module is already used across the app,
and what each approach costs.

## Learning outcomes

After reading this you should be able to:

1. Explain the difference between a **render**, a **re-render** and a **remount** in React.
2. Explain how changing a component's **`key`** forces a remount, and what state is lost when it does.
3. Explain **when a style value is read**: inline styles on every render, `StyleSheet.create` once
   when the file is loaded.
4. Use a **JavaScript getter** so `Colors.HoneyDew` returns a different value per theme without
   changing the code that uses it.
5. Compare three ways to support dark mode and pick one based on how many files it touches and
   what the user experiences.

---

## Starting point

`src/ExpenseTracker/utilities/Colors.tsx` is a plain object of hex values:

```ts
const Colors = {
    MainGreen: '#00D09E',
    LightGreen: '#DFF7E2',
    HoneyDew: '#F1FFF3',
    // ...
}
export default Colors;
```

- It is imported by **53 files**, about **290 uses** (`Colors.MainGreen` alone ~100).
- Nearly all styles are **inline**: `style={{ backgroundColor: Colors.HoneyDew }}`.
- Only `components/Modals/StatusModal.tsx` uses `Colors` inside `StyleSheet.create`.
- There are ~**67 hardcoded colours** (`'white'`, `'black'`, `'gray'`, `#…`) outside `Colors`, plus
  SVGs with fixed strokes (e.g. `TransactionsSvg` is always black).

The goal: dark mode with as few changes to those 53 files as possible.

---

## Core concepts

### Render, re-render, remount

| Term | What happens | State (`useState`, typed text, scroll, current screen) |
| --- | --- | --- |
| **Render** | React calls your component function to work out what to draw. | — |
| **Re-render** | React calls it **again** for an existing component (props/state/context changed). | **Kept** |
| **Remount** | React **destroys** the component and creates a brand-new one. | **Lost** — everything back to initial values, effects run again |

### `key` forces a remount

React uses `key` to decide whether an element is "the same one as last time".
If the key changes, React treats it as a different element: unmount the old, mount a new one.

```tsx
<View key={scheme}>          {/* "light" → "dark" = new key = remount */}
    <ExpenseNavigator />
</View>
```

Everything inside is rebuilt: navigation history, forms, local state.
Data held **outside** components survives — react-query cache and zustand stores.

### When a colour is read

```tsx
// Inline: Colors.HoneyDew is read every time this component renders.
<View style={{ backgroundColor: Colors.HoneyDew }} />

// StyleSheet.create at the top of a file: read ONCE, when the file is first imported.
const styles = StyleSheet.create({ card: { backgroundColor: Colors.HoneyDew } });
```

So a colour only updates if (a) it is read during render **and** (b) the component actually renders
again after the theme changes.

### Getters

A getter is a property that runs a function each time it is read:

```ts
const obj = { get now() { return Date.now(); } };
obj.now; // different value every read, but used like a normal property
```

This lets `Colors.HoneyDew` keep its exact syntax while returning the current theme's colour.

---

## Solution A — Getter `Colors` + `key` remount (fewest changes)

**Idea:** keep `Colors.X` everywhere. Make each property a getter that checks the system theme.
When the theme changes, remount the app so every screen reads the colours again.

```ts
// utilities/Colors.tsx
import { Appearance } from "react-native";

const palette = {
    light: { MainGreen: '#00D09E', HoneyDew: '#F1FFF3', DarkGreen: '#093030', /* ... */ },
    dark:  { MainGreen: '#00D09E', HoneyDew: '#052224', DarkGreen: '#F1FFF3', /* ... */ },
};

type ColorName = keyof typeof palette.light;

const Colors = {} as Record<ColorName, string>;
(Object.keys(palette.light) as ColorName[]).forEach((name) => {
    Object.defineProperty(Colors, name, {
        get: () => palette[Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'][name],
        enumerable: true,
    });
});

export default Colors;
```

```tsx
// App.tsx
const scheme = useColorScheme();
// ...
<View key={scheme} style={{ flex: 1 }}>
    <ExpenseNavigator />
    <ModalsManager />
</View>
```

**Files changed:** `Colors.tsx`, `App.tsx`, plus moving themed colours out of `StyleSheet.create`
in `StatusModal.tsx`. The 53 consumer files are untouched.

**Trade-offs**

| ✅ Pros | ❌ Cons |
| --- | --- |
| Almost no changes; `Colors.X` syntax stays. | Switching theme while the app is open **resets navigation to Home** and **clears half-filled forms**. |
| Easy to understand and to undo. | `StyleSheet.create` colours at module level won't update (must move to inline). |
| Works with the existing inline-style convention. | Hardcoded `'white'`/`'black'` and fixed SVG strokes still need fixing one by one. |

**When to choose it:** you want dark mode quickly and theme switches mid-session are rare
(they usually are — most users only change it in system settings).

---

## Solution B — `useColors()` hook / theme context (the "proper" way)

**Idea:** components ask for colours through a hook. The hook subscribes to the theme, so a theme
change causes a normal **re-render** — no remount, no lost state.

```ts
// utilities/Colors.tsx
import { useColorScheme } from "react-native";

export const palette = { light: { /* ... */ }, dark: { /* ... */ } };

export function useColors() {
    const scheme = useColorScheme();
    return palette[scheme === 'dark' ? 'dark' : 'light'];
}
```

```tsx
// Every component that uses colours
function TransactionCard() {
    const Colors = useColors();          // naming it Colors keeps the rest of the file unchanged
    return <View style={{ backgroundColor: Colors.HoneyDew }} />;
}
```

To let users pick a theme in Settings (not just follow the system), wrap the app in a
`ThemeContext` and have `useColors()` read from it instead of `useColorScheme()`.

**Files changed:** `Colors.tsx` and **every one of the 53 files** (replace the import, add one
line per component). Module-level `StyleSheet.create` colours must move into the component.

**Trade-offs**

| ✅ Pros | ❌ Cons |
| --- | --- |
| Theme switch is a normal re-render — **navigation and forms are kept**. | Touches every file that uses colours. |
| Easy to add an in-app Light / Dark / System setting. | Hooks only work inside components, so colours used in plain functions or constants need rework. |
| Standard React pattern; matches how libraries (React Navigation, Paper) do theming. | More code to review; easier to miss a spot. |

**When to choose it:** you want an in-app theme toggle, or losing navigation state on a theme
switch is not acceptable.

---

## Solution C — Read the theme once at launch (zero UI wiring)

**Idea:** use the getter `Colors` from Solution A but **skip the `key` remount**.

**What happens:** colours are correct when the app starts. If the theme changes while the app is
open, only components that happen to re-render pick up new colours, so the screen becomes a
**mix of light and dark** until the app is restarted.

| ✅ Pros | ❌ Cons |
| --- | --- |
| Smallest change of all (`Colors.tsx` only). | Inconsistent UI after a mid-session theme switch. |
| | Feels buggy; not recommended beyond a prototype. |

Variation: freeze the theme at launch (read `Appearance.getColorScheme()` once, no getters) so it
is at least consistent — the app just won't follow a theme change until restarted.

---

## Comparison

| | A: Getter + remount | B: `useColors()` hook | C: Read at launch |
| --- | --- | --- | --- |
| Files to change | ~3 | ~55 | 1 |
| Follows system theme live | Yes | Yes | No / partially |
| Keeps navigation & forms on switch | **No** | **Yes** | Yes |
| In-app theme toggle | Possible (change the key) | Easy | No |
| Risk of mixed light/dark UI | Low | Low | **High** |

**Recommendation for FinWise:** start with **A**. It gives a working dark mode with ~3 files
changed. Move to **B** only if you add an in-app theme setting or the remount becomes annoying.

---

## Checklist (applies to every solution)

- [ ] Design a dark palette: light surfaces (`HoneyDew`, `LightGreen`) become dark, dark text
      colours (`DarkGreen`, `DarkGreenBar`) become light. Keep brand colours (`MainGreen`) recognisable.
- [ ] Move any `Colors.X` out of module-level `StyleSheet.create` (currently only `StatusModal.tsx`).
- [ ] Replace hardcoded `'white'`, `'black'`, `'gray'` and `#…` values that look wrong in dark mode
      (~67 places) with `Colors` entries.
- [ ] Check SVGs with fixed `stroke`/`fill` (e.g. `TransactionsSvg`) — accept a `color` prop instead.
- [ ] Charts (`react-native-gifted-charts`) take colours as props — make sure they read `Colors` at render.
- [ ] Status bar: set `barStyle` based on the theme.
- [ ] Test by switching the simulator's appearance while the app is open (iOS: Settings → Developer →
      Dark Appearance, or `Cmd+Shift+A` in the simulator).

---

## What was applied (Solution B)

- **`context/useThemeStore.ts`** — zustand store with `theme: 'light' | 'dark'`, `toggleTheme()`
  and `loadTheme()`. Starts from the system theme; the user's choice is saved with `SecureStorage` (Keychain)
  and restored in `App.tsx` on launch.
- **`utilities/Colors.tsx`** — `palette.light` / `palette.dark` with the same names, plus a new
  `Text` colour (default text). Dark accents are shifted slightly (e.g. `MainGreen` `#00D09E` →
  `#00B98C`, `OceanBlue` `#0068FF` → `#3D8BFF`) so the two themes are easy to tell apart.
  `useColors()` returns the active palette.
- **`utilities/GlobalStyles.tsx`** — `useGlobalStyles()`; every text style now carries
  `Colors.Text`, so default text is readable on dark surfaces.
- **Every component** that used colours or text styles now starts with
  `const Colors = useColors();` / `const GlobalStyles = useGlobalStyles();`. This was done with a
  TypeScript-AST codemod, so the rest of each file is unchanged.
- **Spread order fixed** where a `color` came *before* `...GlobalStyles.x` (it would now be
  overridden): the spread was moved first.
- **`StatusModal.tsx`** — its module-level `StyleSheet.create` and variant table became
  `makeStyles(Colors, GlobalStyles)` + `useMemo`, and `getVariants(Colors)`.
- **Legacy `generate*BarData` helpers** in `TransactionHelpers.tsx` (unused) keep the light palette,
  since plain functions can't call hooks.
- **Profile** has a "Dark Mode" row with a `Switch`; the status bar switches between dark and light
  content.

**Still to do:** ~67 hardcoded `'white'` / `'black'` / `'gray'` / hex values and some SVGs with fixed
strokes don't follow the theme yet.
