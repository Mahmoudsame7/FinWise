# FinWise — Features

A personal finance tracker built with React Native. Most features are backed by a REST API
(`src/ExpenseTracker/networking/endpoints.ts`); a few screens still use the bundled mock data
in `src/ExpenseTracker/data/`.

Status legend: ✅ working against the API · 🧪 UI only / mock data · 🚧 partially implemented

## Onboarding & Authentication

| Feature | Status | Where |
|---|---|---|
| Splash screen that restores the session (tokens + saved user) from encrypted storage | ✅ | `feature/Splash`, `context/useTransactionStore.tsx` → `initializeApp` |
| Welcome screen shown on first launch only (`FIRST_TIME` flag) | ✅ | `feature/Welcome` |
| Email/password login with form validation (react-hook-form + zod) | ✅ | `feature/Login`, `hooks/useLogin.ts` |
| Sign up / registration | ✅ | `feature/Signup`, `hooks/useSignup.ts` |
| Account setup after first login (create a cash / bank account with an initial balance) | 🚧 | `feature/AccountSetup` (route currently commented out in `BoardingStack`) |
| Biometric prompt (Face ID / Touch ID / fingerprint) on the login screen | 🚧 | `feature/Login/screens/Login.tsx` — prompt works, success does not log in yet |
| Access + refresh tokens stored in `react-native-encrypted-storage` | ✅ | `networking/config/TokenManager.ts` |
| Automatic token refresh on 401 with single-flight refresh and request retry | ✅ | `networking/CustomFetch.ts` |
| Auto-logout when the refresh token is invalid | ✅ | `TokenManager.setLogoutCallback` |
| Logout | ✅ | Profile screen |

## Home (Dashboard)

| Feature | Status | Where |
|---|---|---|
| Total balance, income and expense overview | ✅ | `feature/Home`, `hooks/useSummary.ts` (`account/summary`) |
| Transactions list filtered by period (daily / weekly / monthly) with infinite scroll | ✅ | `feature/Home/hooks/useTransactionsByPeriod.tsx` |

## Transactions

| Feature | Status | Where |
|---|---|---|
| Add transaction (income or expense) with date, account, category, amount, title, note | ✅ | `feature/AddTransaction`, `hooks/useAddTransaction.ts` |
| Add expense from a category | ✅ | `feature/AddExpense` |
| Transaction history grouped by month (section list) | ✅ | `feature/Transactions/components/TransactionsSectionList.tsx` |
| Filter transactions by income / expense | ✅ | `feature/Transactions/screens/TransactionScreen.tsx` |
| Caches refresh automatically after adding a transaction | ✅ | invalidates `transactions`, `summary`, `transactions-summary` queries |

## Categories

| Feature | Status | Where |
|---|---|---|
| Expense categories grid with icons (from API) | ✅ | `feature/Categories`, `hooks/useCategories.ts` |
| Transactions for a single category | ✅ | `feature/CategoryExpenses` |
| Add a new category | 🚧 | modal in `CategoriesScreen` still calls the removed store action `addNewCategory`; `CategoriesService.AddCategory` exists but isn't wired |

## Savings

| Feature | Status | Where |
|---|---|---|
| Saving categories (Travel, House, Car, Wedding, …) | 🧪 | `feature/SavingCategories`, `data/SavingCategoriesData.tsx` |
| Savings per category with target progress | 🧪 | `feature/CategorySavings`, `components/TargetProgress.tsx`, `TargetSection.tsx` |
| Add saving | 🧪 | `feature/AddSaving` |

## Analysis & Search

| Feature | Status | Where |
|---|---|---|
| Income vs expense bar charts for daily / weekly / monthly / yearly periods | ✅ | `feature/ExpenseAnalysis`, `react-native-gifted-charts` |
| Period totals (income and expense per period) | ✅ | `hooks/useTransactionsSummary.ts` (`transaction/*-summary`) |
| Search transactions by text, category, account, type and date | ✅ | `feature/Search`, `hooks/useSearchTransactions.ts` |

## Profile & Settings

| Feature | Status | Where |
|---|---|---|
| Profile screen | ✅ | `feature/Profile` |
| Edit profile (PATCH `users/:id`) | ✅ | `feature/EditProfile` |
| Settings menu | 🧪 | `feature/Settings/screens/Settings.tsx` |
| Notification settings toggles | 🧪 | `NotificationSettings.tsx` |
| Change password | 🧪 | `PasswordSettings.tsx` |
| Delete account | 🧪 | `DeleteAccount.tsx` |
| Notifications list | 🧪 | `feature/Notifications` |

## UI / UX

- Custom floating bottom tab bar (Home, Analysis, Transactions, Categories, Profile) with SVG icons
- Shared `Screen` layout (header, back, notifications button) and `FormField` component
  (text, number, text area, date picker, dropdown)
- Lottie animations, linear gradients, Reanimated animations
- Keyboard-aware forms (`react-native-keyboard-controller`)

## Side experiment: Stories

`src/StoryExample/` contains an Instagram-style multi-story viewer (`react-native-story-view`,
`react-native-video` with caching). It is not wired in by default — swap `<ExpenseNavigator />`
for `<StoryNavigator />` in `App.tsx` to try it.
