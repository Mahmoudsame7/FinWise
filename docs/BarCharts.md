# Income / Expense Bar Chart

How `IncomeExpenseBarChart` renders the `/transactions-summary` data, and how it uses the
helpers in `toChartData.ts`.

- Component: `src/ExpenseTracker/feature/ExpenseAnalysis/components/IncomeExpenseBarChart.tsx`
- Helpers: `src/ExpenseTracker/feature/ExpenseAnalysis/utils/toChartData.ts`
- Built with `victory-native` (`CartesianChart`, `BarGroup`) on Skia, so the bars animate on the UI thread.

One example is used throughout this document.

## Example input

`useTransactionsSummary` returns this for the **daily** period:

```js
summary = [
  { day: "Monday",    total_income: "500", total_expense: "320.5" },
  { day: "Tuesday",   total_income: null,  total_expense: 830 },
  { day: "Wednesday", total_income: 200,   total_expense: "0" },
]
```

The amounts are a mix of strings, numbers and `null`, which is how the API can send them.

---

## 1. Helper functions (`toChartData.ts`)

### `toNumber(value)`: internal only, not exported

Converts any value to a number. Anything that isn't a finite number becomes `0`.

```js
toNumber("500")  → 500
toNumber(null)   → 0     // Number(null) is 0
toNumber("abc")  → 0     // NaN isn't finite, so it falls back to 0
```

### `toChartData(summary)` → `ChartRow[]`

Turns each API item into `{ label, income, expense }`. The label comes from the first field that
exists: `day ?? week_name ?? month_name ?? year`. Only one of these is present per period. Data
from the previous period, still shown while the next one loads, also gets the right labels.

| Period  | Label field  | Example      |
|---------|--------------|--------------|
| daily   | `day`        | `"Mon"`      |
| weekly  | `week_name`  | `"1st Week"` |
| monthly | `month_name` | `"Jan"`      |
| yearly  | `year`       | `2025`       |

```js
toChartData(summary) →
[
  { label: "Monday",    income: 500, expense: 320.5 },
  { label: "Tuesday",   income: 0,   expense: 830 },
  { label: "Wednesday", income: 200, expense: 0 },
]
toChartData(undefined) → []      // while the query is still loading
```

### `niceYScale(maxValue, sections = 4)` → `{ max, ticks }`

Picks a round top value and evenly spaced ticks for the y-axis, so the axis doesn't end on an
odd number like 830. With the largest bar at 830:

```
rough        = 830 / 4                 = 207.5
power        = 10^floor(log10(207.5))  = 100
fraction     = 207.5 / 100             = 2.075
niceFraction = 2.5      (rounded up to 1, 2, 2.5, 5 or 10)
step         = 2.5 × 100               = 250
→ { max: 1000, ticks: [0, 250, 500, 750, 1000] }
```

### `shortenLabel(label)`

Shortens full day and month names to three letters and leaves everything else alone.

```js
shortenLabel("Monday")   → "Mon"
shortenLabel("1st Week") → "1st Week"
shortenLabel("2025")     → "2025"
```

### `formatCompact(value)`

Makes the y-axis numbers short.

```js
formatCompact(750)     → "750"
formatCompact(1000)    → "1k"
formatCompact(1500)    → "1.5k"
formatCompact(2000000) → "2M"
```

---

## 2. Values computed on every render

In order of appearance in `IncomeExpenseBarChart.tsx`:

| Value | What it is | Example result |
|---|---|---|
| `font = useFont(...)` | Skia font for the x labels (Skia draws its own text) | `null` at first, then the loaded font |
| `data = toChartData(summary)` | Clean rows | the 3 rows above |
| `yScale = niceYScale(max of all income/expense)` | Fixed y-axis scale | `{ max: 1000, ticks: [0,250,500,750,1000] }` |
| `slotWidth` | Width per bar group: the widest `shortenLabel(label)` measured with the font, + `LABEL_GAP` (12), but at least `MIN_SLOT_WIDTH` (36) | "Mon" is about 18px → 18 + 12 = 30 → **36** |
| `chartWidth` | `max(viewportWidth, slotWidth × rows)` | max(300, 108) = **300** (no scrolling) |
| `plotWidth` | `bounds.right - bounds.left` (measured by Victory) | 0 until measured, then about 300 |
| `edgePadding` | `plotWidth / rows / 2`, so each group sits in the middle of its slot | 300 / 3 / 2 = **50** |
| `tiny` | `yScale.max × 0.001` | **1** |

`useMemo` caches `data`, `yScale` and `slotWidth`. They are only recalculated when `summary`,
`data` or `font` change.

### `flatten` and `withMinHeight`

These two helpers turn the rows into what the chart actually draws (`shownData`):

- **`flatten(rows)`** sets every bar to `tiny`:
  `[{Monday, 1, 1}, {Tuesday, 1, 1}, {Wednesday, 1, 1}]`
- **`withMinHeight(rows)`** keeps the real values but raises zeros to `tiny`:
  `[{Monday, 500, 320.5}, {Tuesday, 1, 830}, {Wednesday, 200, 1}]`

They use a tiny value instead of `0` because a bar of height 0 is drawn as a plain rectangle,
and Victory can't animate that into a rounded bar.

---

## 3. Render timeline, step by step

**Render 1: first mount**
- `font = null`, `viewportWidth = 0`, `bounds = null`.
- `shownData` starts as `flatten(data)`, so all bars are flat.
- The JSX returns the outer row with an empty y-axis column (because `bounds` is null) and an
  empty right `View`. The `ScrollView` isn't rendered because `viewportWidth` is 0.
- The `useEffect` runs: `isMeasured` is false, so it sets the flat data again.

**Render 2: after the right `View` is laid out**
- `onViewportLayout` fires and sets `viewportWidth` to 300.
- The `ScrollView` and `CartesianChart` now render with `shownData` (flat bars).
- The x labels use `formatXLabel` → `shortenLabel`, giving "Mon", "Tue", "Wed". They only
  appear once `font` has loaded.

**Render 3: after Victory measures the plot area**
- `onChartBoundsChange={setBounds}` gives you, for example, `{ left: 0, right: 300, top: 10, bottom: 150 }`.
- `plotWidth` becomes 300, `edgePadding` becomes 50, and `isMeasured` becomes true.
- The y-axis column now draws one `<Text>` per tick. For tick 750:
  `y = 10 + (1 - 750/1000) × (150 - 10) = 45`, so the text goes at `top: 45 - 7 = 38` and shows
  `formatCompact(750)` = "750". Tick 1000 shows "1k".
- The `useEffect` runs again because `isMeasured` changed. The flat `shownData` has the same 3
  labels as `data`, so this counts as the same period. It calls
  `setShownData(withMinHeight(data))`.

**Render 4: the bars grow**
- `CartesianChart` gets the real values. `BarGroup.Bar` has `animate={ANIMATION}`, so each bar
  grows from 1 to its real height over 500ms on the UI thread.
- Income bars are `Colors.LightMainGreen` and expense bars are `Colors.OceanBlue`, side by side
  in each group.

**Later: the font finishes loading.** Whenever that happens, the component re-renders,
`slotWidth` is recalculated with real text widths, and the x labels appear.

---

## 4. When the data changes

### Switching period (daily → weekly)

`summary` changes, which changes `data` to 4 rows ("1st Week", …). The effect compares them with
`shownData`: 3 rows vs 4 rows means it's a new period, so it:

1. Scrolls back to x = 0.
2. Sets `flatten(newData)`, so 4 flat bars appear.
3. On the next frame (`requestAnimationFrame`), sets `withMinHeight(newData)`, so the bars grow.

This is needed because Victory can't smoothly animate 3 bars into 4. It would just jump, so the
code shows them flat first and then grows them.

### Refetching the same period

For example, after adding a transaction. The labels match, so it calls
`setShownData(withMinHeight(data))` directly. Victory then animates each bar from its old height
to the new one.

### Scrolling

For a period with many groups, like yearly over many years, `slotWidth × rows` can be wider than
the viewport. Then `chartWidth > viewportWidth` and `scrollEnabled` turns on. The y-axis numbers
stay visible because they're drawn in a separate fixed column outside the `ScrollView`. Victory's
own y-axis has no font, so it only draws the dashed grid lines.

```
[ y-axis numbers (fixed, 32px) | ScrollView → CartesianChart (chartWidth) ]
```
