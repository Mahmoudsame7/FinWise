import { TransactionType } from "../../../types/Account";

export type CategorySummaryPeriod = 'week' | 'month' | 'year' | 'all';

export type CategorySummaryItem = {
  categoryId: string;
  title: string;
  total: number;
  count: number;
  percentage: number;
};

// Response of GET /transaction/category-summary
export type CategorySummary = {
  period: CategorySummaryPeriod;
  type: TransactionType;
  startDate: string | null;
  endDate: string | null;
  total: number;
  categories: CategorySummaryItem[];
};
