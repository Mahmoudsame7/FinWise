import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { GetCategorySummary } from "../../../networking/services/TransactionsService";
import { TransactionType } from "../../../types/Account";
import { CategorySummary, CategorySummaryPeriod } from "../types/CategorySummary";

// The Analysis tabs map to the same backend periods as the bar-chart summaries
// (see useTransactionsSummary): daily → week, weekly → month, monthly → year, yearly → all.
const TIMESPAN_TO_PERIOD: Record<string, CategorySummaryPeriod> = {
  daily: 'week',
  weekly: 'month',
  monthly: 'year',
  yearly: 'all',
};

export const useCategorySummary = (timespan: string, type: TransactionType) => {
  const period = TIMESPAN_TO_PERIOD[timespan] ?? 'week';
  return useQuery<CategorySummary>({
    // Starts with 'transactions-summary' so the existing transaction mutations,
    // which invalidate ['transactions-summary'], refresh the pie too.
    queryKey: ['transactions-summary', 'category', period, type],
    queryFn: () => GetCategorySummary(period, type),
    placeholderData: keepPreviousData,
  });
};
