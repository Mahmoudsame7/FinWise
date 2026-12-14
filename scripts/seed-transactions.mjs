// Seeds demo transactions for one user so the charts and lists have data.
//
// For every month of the year up to today it adds 5 transactions (1 income + 4 expenses) on
// random days, spread over the user's accounts and categories.
//
// Usage (Node 18+):
//   SEED_EMAIL=you@example.com SEED_PASSWORD=secret node scripts/seed-transactions.mjs
// Options (env):
//   SEED_BASE_URL   API base URL, default https://finwise-backend-seven.vercel.app/
//   SEED_YEAR       year to fill, default the current year
//   SEED_PER_MONTH  transactions per month, default 5
//   SEED_DRY_RUN=1  print what would be created without sending it

const BASE_URL = (process.env.SEED_BASE_URL ?? "https://finwise-backend-seven.vercel.app/").replace(/\/?$/, "/");
const EMAIL = process.env.SEED_EMAIL;
const PASSWORD = process.env.SEED_PASSWORD;
const YEAR = Number(process.env.SEED_YEAR ?? new Date().getFullYear());
const PER_MONTH = Number(process.env.SEED_PER_MONTH ?? 5);
const DRY_RUN = process.env.SEED_DRY_RUN === "1";

if (!EMAIL || !PASSWORD) {
    console.error("Set SEED_EMAIL and SEED_PASSWORD.");
    process.exit(1);
}

const INCOME_TITLES = ["Salary", "Freelance project", "Bonus", "Side gig", "Refund"];
const EXPENSE_TITLES = [
    "Groceries", "Rent", "Electricity bill", "Internet", "Restaurant", "Coffee", "Fuel",
    "Taxi", "Pharmacy", "Gym membership", "Clothes", "Movie night", "Phone bill", "Gift",
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const randInt = (min, max) => Math.floor(min + Math.random() * (max - min + 1));
// The API sometimes wraps lists as { data: [...] }.
const asList = (body) => (Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : []);

let accessToken = null;

async function api(path, { method = "GET", body } = {}) {
    const res = await fetch(BASE_URL + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json;
    try {
        json = text ? JSON.parse(text) : null;
    } catch {
        json = text;
    }
    if (!res.ok || json?.statusCode >= 400) {
        throw new Error(`${method} ${path} → ${res.status}: ${typeof json === "string" ? json : JSON.stringify(json)}`);
    }
    return json;
}

async function main() {
    const login = await api("login", { method: "POST", body: { email: EMAIL, password: PASSWORD } });
    accessToken = login?.accessToken ?? login?.data?.accessToken;
    if (!accessToken) {
        throw new Error("Login response has no accessToken.");
    }

    const accounts = asList(await api("account"));
    const categories = asList(await api("category"));
    if (accounts.length === 0) throw new Error("This user has no accounts. Finish account setup in the app first.");
    if (categories.length === 0) throw new Error("This user has no categories. Add one in the app first.");
    console.log(`Logged in. ${accounts.length} account(s), ${categories.length} categor(y/ies).`);

    const now = new Date();
    const lastMonth = YEAR === now.getFullYear() ? now.getMonth() : 11;
    let created = 0;

    for (let month = 0; month <= lastMonth; month++) {
        // Don't create future transactions in the current month.
        const daysInMonth = new Date(YEAR, month + 1, 0).getDate();
        const lastDay = YEAR === now.getFullYear() && month === now.getMonth() ? now.getDate() : daysInMonth;

        for (let i = 0; i < PER_MONTH; i++) {
            const isIncome = i === 0;
            const date = new Date(YEAR, month, randInt(1, lastDay), randInt(8, 21), randInt(0, 59));
            if (date > now) date.setTime(now.getTime() - 60_000);

            const tx = {
                accountId: pick(accounts).id,
                categoryId: pick(categories).id,
                title: pick(isIncome ? INCOME_TITLES : EXPENSE_TITLES),
                amount: isIncome ? randInt(30, 60) * 100 : randInt(20, 900),
                type: isIncome ? "income" : "expense",
                note: "Seeded demo data",
                transactionTime: date.toISOString(),
            };

            if (DRY_RUN) {
                console.log("[dry run]", tx.transactionTime.slice(0, 10), tx.type, tx.amount, tx.title);
            } else {
                await api("transaction", { method: "POST", body: tx });
                console.log("created", tx.transactionTime.slice(0, 10), tx.type, tx.amount, tx.title);
            }
            created++;
        }
    }

    console.log(`${DRY_RUN ? "Would create" : "Created"} ${created} transactions for ${YEAR}.`);
}

main().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
