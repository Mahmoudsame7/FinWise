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

## Offline mode

| Feature | Status | Where |
|---|---|---|
| Connection tracking with NetInfo, shared with React Query's `onlineManager` | ✅ | `networking/config/queryClient.ts` |
| "You're offline" banner under the header of every screen while offline | ✅ | `components/OfflineBanner.tsx` (rendered by `Screen`), `hooks/useIsOnline.ts` |
| "Back online" modal when the connection returns | ✅ | `components/Modals/NetworkStatusModal.tsx` |
| Every successful query is saved to disk and restored on launch (kept for 7 days) | ✅ | `networking/config/queryClient.ts` (`PersistQueryClientProvider` in `App.tsx`) |
| Offline, queries pause instead of failing, and refetch when the connection returns | ✅ | `onlineManager` + NetInfo |
| Saved cache is encrypted (AES-256) | ✅ | `networking/config/QueryCacheStorage.ts` |
| Screens opened offline for the first time (nothing saved) show `--` for amounts and a "Not available offline" message for lists, charts and dropdowns, then fill in when back online | ✅ | `utilities/QueryHelpers.ts` (`formatMoney`, `isWaitingForNetwork`), `components/OfflineEmptyState.tsx` |
| Cache cleared on logout, so the next user can't see it | ✅ | `context/useTransactionStore.tsx` → `logout` |
| Losing the connection during a token refresh doesn't log the user out | ✅ | `networking/CustomFetch.ts` |
| Adding transactions offline: saved in an encrypted queue, sent from "Sync all", without duplicates (`id`) | ✅ | `networking/transactionOutbox.ts`, `hooks/useOutbox.ts`, `hooks/useAddTransaction.ts` |
| Pending Transactions screen: unsent transactions, with sync all, clear all and discard one | ✅ | `feature/PendingTransactions/screens/PendingTransactionsScreen.tsx` |
| Loading modal while "Sync all" is sending | ✅ | `components/Modals/SyncingModal.tsx` |
| Automatic sync (launch, login, back online, foreground, after another save) | 🚧 | written but commented out for now: `hooks/useOutbox.ts`, `submitTransaction` in `networking/transactionOutbox.ts` |
| Sync icon next to notifications that opens it, disabled when nothing is pending | ✅ | `components/PendingSyncButton.tsx` (rendered by `Screen`) |
| Editing or deleting transactions offline | 🚧 | not started |

Change `buster` in `persistOptions` whenever the shape of cached API data changes; old caches
are then discarded instead of being read with the wrong shape.

### How the transaction outbox works

Save first, send second, and remove only when the server has answered for certain.

```mermaid
flowchart TD
    tap["You tap save"] --> saved["Saved to the outbox<br/>Gets its permanent id"]
    saved -->|Online| send["Send to the server<br/>POST with the id"]
    saved -->|Offline| waiting["Waiting<br/>Kept with the same id"]
    waiting -->|Sync all| send

    send --> sent["Sent<br/>2xx: added now<br/>409: added before"]
    send --> retry["Retry<br/>No answer, 401, 408, 429,<br/>or 500 and up"]
    send --> rejected["Rejected<br/>Any other 4xx,<br/>such as 400 or 404"]

    retry --> waiting
    sent --> removed["Removed<br/>Lists and totals refresh"]
    rejected --> stopped["Never sent again<br/>First try: error shown, removed<br/>Later try: kept, marked with the reason"]

    classDef keep fill:#FAEEDA,stroke:#854F0B,color:#633806
    classDef done fill:#EAF3DE,stroke:#3B6D11,color:#27500A
    classDef refused fill:#FCEBEB,stroke:#A32D2D,color:#791F1F
    class waiting,retry keep
    class sent,removed done
    class rejected,stopped refused
```

**What sends waiting transactions:** only "Sync all" on the Pending Transactions screen. Automatic
sync is commented out for now; when on, it also runs on app launch, login, connection back, app back
to the foreground, and after another transaction is saved successfully.

| Status | Meaning | What happens |
|---|---|---|
| `sent` | The server has it, now or from an earlier try | Removed from the outbox |
| `retry` | The result is unknown, or the problem is temporary | Kept and sent again later |
| `rejected` | The server refused it | Never sent again |

- **Why retrying is safe:** the `id` is created once, before the first send, and never changes. If a
  response is lost, the backend recognises the same `id` on the next try.
- **During a sync:** no answer or a 401 stops the sync, because the rest would fail too. A 408, 429
  or 500 and up only skips that transaction.
- **Logout:** waiting transactions stay on the device and are only sent when the same user logs in
  again.

### Why the cache is stored this way

**Keychain (iOS) and Keystore (Android) already store data securely. Why add MMKV?**

Keychain is built for small secrets such as tokens and passwords, not for a cache that is rewritten
often. The persister saves the whole cache as one value, up to about once a second while data
changes, and with months of transactions that can be a few MB.

| | Keychain / Keystore | MMKV |
|---|---|---|
| Built for | Small secrets (a few hundred bytes) | App data of any size |
| Write speed | Slow. On iOS each write goes through a system service, and on Android each value is encrypted through Keystore | Very fast, using a memory-mapped file |
| Large values | Not designed for them. On Android, react-native-keychain keeps the encrypted values in a preferences file that is loaded into memory as a whole | Fine with megabytes |
| After uninstall (iOS) | Data stays on the device | Deleted with the app |

Writing the cache to Keychain every second would be slow and could freeze the UI. So each storage
does what it is good at: Keychain holds one 32-character key, and MMKV holds the cache, encrypted
with that key.

**Why generate a random encryption key instead of using a fixed one?**

A fixed key would have to be written in the JavaScript code, which ships inside the app:

- Anyone can unpack the IPA or APK and read the key from the bundle (Hermes bytecode still contains
  plain strings).
- Every install would share the same key, so finding it once would unlock every user's cache file,
  from a backup, a rooted phone or a copied file.

A fixed key would only hide the data, not protect it. The random key is different for each install
and is stored only in Keychain / Keystore, so only this app on this device can read it. A copied
cache file is useless without that device's key.

If the key is missing (first launch, or Keychain was reset), the old cache file can't be decrypted,
so it is deleted and a new, empty cache is created with a new key.

**What this doesn't protect against:** someone with full control of an unlocked, rooted or
jailbroken phone while the app is running can read the data from memory, as with any app. The goal
is protecting the file when it is copied off the device.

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
