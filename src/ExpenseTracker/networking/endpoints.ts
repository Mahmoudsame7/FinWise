import ENV from "./config/environment";

const BASE_URL = ENV?.BASE_URL;

export const endpoints = {
  login: BASE_URL + "login",
  refresh_token: BASE_URL + "login/refresh-token",
  users: BASE_URL + "users",
  changePassword:  BASE_URL + `users/change-password`,
  accounts: BASE_URL + "account",
  accounts_summary: BASE_URL + "account/summary",
  categories: BASE_URL+"category",
  // The caller's own categories (CRUD). "available" = defaults + own, each with isDefault.
  userCategories: BASE_URL+"user-category",
  availableCategories: BASE_URL+"user-category/available",
  transactions:BASE_URL+'transaction',
  transactionByPeriod: BASE_URL+'transaction/period',
  transactionWeekSummary: BASE_URL+'transaction/week-summary',
  transactionMonthSummary: BASE_URL+'transaction/month-summary',
  transactionYearSummary: BASE_URL+'transaction/year-summary',
  transactionAllSummary: BASE_URL+'transaction/all-summary',
  searchTransactions: BASE_URL+'transaction/search',
  transactionCategorySummary: BASE_URL+'transaction/category-summary',
}