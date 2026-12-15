# FinWise — Features

A personal finance tracker built with React Native. Most features are backed by a REST API
(`src/ExpenseTracker/networking/endpoints.ts`); a few screens still use the bundled mock data
in `src/ExpenseTracker/data/`.

Status legend: ✅ working against the API · 🧪 UI only / mock data · 🚧 partially implemented

## Onboarding & Authentication

| Feature | Status | Where |
|---|---|---|
| Splash screen that restores the session (tokens + saved user) from the Keychain | ✅ | `feature/Splash`, `context/useTransactionStore.tsx` → `initializeApp` |
| Welcome screen shown on first launch only (`FIRST_TIME` flag) | ✅ | `feature/Welcome` |
| Email/password login with form validation (react-hook-form + zod) | ✅ | `feature/Login`, `hooks/useLogin.ts` |
| Sign up / registration | ✅ | `feature/Signup`, `hooks/useSignup.ts` |
| Account setup after first login (create a cash / bank account with an initial balance) | 🚧 | `feature/AccountSetup` (route currently commented out in `BoardingStack`) |
| Biometric prompt (Face ID / Touch ID / fingerprint) on the login screen | 🚧 | `feature/Login/screens/Login.tsx` — prompt works, success does not log in yet |
| Access + refresh tokens stored in `react-native-keychain` (via `utilities/SecureStorage.ts`) | ✅ | `networking/config/TokenManager.ts` |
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
| Change password | ✅ | `PasswordSettings.tsx`, `hooks/useChangePassword.ts` |
| Delete account | 🧪 | `DeleteAccount.tsx` |
| Notifications list | 🧪 | `feature/Notifications` |

## UI / UX

- Custom floating bottom tab bar (Home, Analysis, Transactions, Categories, Profile) with SVG icons
- Shared `Screen` layout (header, back, notifications button) and `FormField` component
  (text, number, text area, date picker, dropdown)
- Lottie animations, linear gradients, Reanimated animations
- Keyboard-aware forms (`react-native-keyboard-controller`)

## Demo data (seed script)

`scripts/seed-transactions.mjs` fills a user's account with demo transactions so the charts and
lists have something to show. For each month of the year up to today it adds a set number of
transactions (by default 5: 1 income + 4 expenses) on random days, spread across the user's
accounts and categories. Every seeded transaction has the note `Seeded demo data`.

The user must already have at least one account and one category. Needs Node 18+.

```bash
# Add 5 transactions per month for the current year
SEED_EMAIL='you@example.com' SEED_PASSWORD='your-password' node scripts/seed-transactions.mjs

# Preview only: print what would be created, send nothing
SEED_DRY_RUN=1 SEED_EMAIL='you@example.com' SEED_PASSWORD='your-password' node scripts/seed-transactions.mjs

# 10 transactions per month instead of 5
SEED_PER_MONTH=10 SEED_EMAIL='you@example.com' SEED_PASSWORD='your-password' node scripts/seed-transactions.mjs

# Fill a past year (every month of it)
SEED_YEAR=2025 SEED_EMAIL='you@example.com' SEED_PASSWORD='your-password' node scripts/seed-transactions.mjs

# Use a local backend instead of the hosted one
SEED_BASE_URL='http://localhost:3000/' SEED_EMAIL='you@example.com' SEED_PASSWORD='your-password' node scripts/seed-transactions.mjs
```

| Option | Default | What it does |
| --- | --- | --- |
| `SEED_EMAIL` | — (required) | Email of the user to add transactions to |
| `SEED_PASSWORD` | — (required) | That user's password |
| `SEED_PER_MONTH` | `5` | Transactions per month (the first one each month is income, the rest expenses) |
| `SEED_YEAR` | current year | Year to fill; the current year stops at today, so nothing is dated in the future |
| `SEED_BASE_URL` | `https://finwise-backend-seven.vercel.app/` | API base URL |
| `SEED_DRY_RUN` | off | Set to `1` to print the transactions without creating them |

Options can be combined. **Each real run adds a new set of transactions**; it doesn't check what is
already there, so running it twice doubles the data. To remove seeded data, look for the note
`Seeded demo data`.

## Side experiment: Stories

`src/StoryExample/` contains an Instagram-style multi-story viewer (`react-native-story-view`,
`react-native-video` with caching). It is not wired in by default — swap `<ExpenseNavigator />`
for `<StoryNavigator />` in `App.tsx` to try it.
