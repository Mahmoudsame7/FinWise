// Turns the /transactions-summary API response into rows for the Victory Native bar chart.
//
// The API returns one item per bar group. The label field depends on the period:
//   daily   → item.day         (e.g. "Mon")       — the last 7 days
//   weekly  → item.week_name   (e.g. "1st Week")  — the weeks of this month
//   monthly → item.month_name  (e.g. "Jan")       — the months of this year
//   yearly  → item.year        (e.g. 2025)        — every year with transactions
// Only one of them is present, so the label is read from whichever exists. That way data from
// the previous period (shown while the next one loads) still gets the right labels.
// Amounts may arrive as strings, so they are converted to numbers.

export type ChartRow = {
    label: string,
    income: number,
    expense: number,
};

type SummaryItem = {
    day?: string,
    week_name?: string,
    month_name?: string,
    year?: string | number,
    total_income?: string | number | null,
    total_expense?: string | number | null,
};

const toNumber = (value: unknown) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
};

export function toChartData(summary: SummaryItem[] | undefined): ChartRow[] {
    if (!Array.isArray(summary)) {
        return [];
    }
    return summary.map((item) => ({
        label: String(item.day ?? item.week_name ?? item.month_name ?? item.year ?? ""),
        income: toNumber(item.total_income),
        expense: toNumber(item.total_expense),
    }));
}

const LONG_NAMES = [
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
    "january", "february", "march", "april", "may", "june", "july", "august",
    "september", "october", "november", "december",
];

// Day and month names become 3 letters ("Wednesday" → "Wed", "September" → "Sep").
// Anything else ("1st Week", "2025") is left as is.
export function shortenLabel(label: string): string {
    return LONG_NAMES.includes(label.trim().toLowerCase()) ? label.trim().slice(0, 3) : label;
}

// Round y-axis steps: picks a top value and ticks like 0 / 250 / 500 / 750 / 1000
// instead of whatever odd number the largest bar happens to be.
export function niceYScale(maxValue: number, sections = 4): { max: number, ticks: number[] } {
    const rough = Math.max(maxValue, 1) / sections;
    const power = Math.pow(10, Math.floor(Math.log10(rough)));
    const fraction = rough / power;
    const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
    const step = niceFraction * power;
    const ticks = Array.from({ length: sections + 1 }, (_, i) => i * step);
    return { max: step * sections, ticks };
}

// Short y-axis labels: 950 → "950", 1500 → "1.5k", 2000000 → "2M".
export function formatCompact(value: number): string {
    const abs = Math.abs(value);
    if (abs >= 1_000_000) {
        return `${Number((value / 1_000_000).toFixed(1))}M`;
    }
    if (abs >= 1_000) {
        return `${Number((value / 1_000).toFixed(1))}k`;
    }
    return `${Math.round(value)}`;
}
