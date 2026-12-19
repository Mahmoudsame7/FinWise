import { FetchStatus } from "@tanstack/react-query";

// Shown in place of an amount that hasn't been loaded (offline first visit, or a failed request).
export const MISSING_VALUE = "--";

// "$1200" / "-$1200", or "--" when the amount isn't loaded. Use instead of `$${summary.x}`, which
// crashes or shows "$undefined" when the query has no data.
export const formatMoney = (value: number | string | null | undefined, sign: "" | "-" = ""): string =>
    value === null || value === undefined ? MISSING_VALUE : `${sign}$${value}`;

// True when a query has nothing to show because it is waiting for the connection: offline, with
// nothing in memory or in the saved cache. React Query fetches it by itself once back online.
//
// Note: in this state isLoading is false (the query isn't fetching, it's paused), so
// `isLoading ? spinner : data.x` would read data while it is still undefined.
export const isWaitingForNetwork = (query: { data: unknown; fetchStatus: FetchStatus }): boolean =>
    query.data === undefined && query.fetchStatus === "paused";
