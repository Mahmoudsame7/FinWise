import { create } from "zustand";
import { onlineManager } from "@tanstack/react-query";
import { useExpenseStore } from "../context/useTransactionStore";
import { TransactionType } from "../types/Account";
import { generateUuid } from "../utilities/generateUuid";
import { queryCacheStorage } from "./config/QueryCacheStorage";
import { queryClient } from "./config/queryClient";
import { AddTransaction } from "./services/TransactionsService";

// Queue of new transactions the server hasn't confirmed yet, kept in encrypted storage.
//
// Every new transaction is saved here first, then sent, and removed once the server has it. So it
// survives being offline, losing the connection mid-request, and the app being closed.
// Retrying is safe because each one keeps the same id, which the backend uses to recognise
// a transaction it already added.
//
// It is separate from the React Query cache on purpose: the cache expires and is cleared on
// logout, and unsent transactions must not be. Each one belongs to a user and is only shown and
// sent while that user is logged in.

const STORAGE_KEY = "PENDING_TRANSACTIONS";

export type NewTransaction = {
    accountId: string | null;
    categoryId: string | null;
    title: string;
    amount: number;
    type: TransactionType;
    note?: string;
    transactionTime: string;
};

export type PendingTransaction = {
    id: string;
    userId: string;
    data: NewTransaction;
    // Set when the server refused it (e.g. its category was deleted). It is not sent again.
    error?: string;
};

type OutboxStore = {
    items: PendingTransaction[];
    isSyncing: boolean;
};

export const useOutboxStore = create<OutboxStore>(() => ({ items: [], isSyncing: false }));

const getItems = () => useOutboxStore.getState().items;
const getUserId = (): string | null => useExpenseStore.getState().user?.id ?? null;

// ---- Storage ----

let loadPromise: Promise<void> | null = null;

// Reads the saved queue once. Everything that changes the queue waits for this first, otherwise
// it would overwrite what is saved.
export const loadOutbox = (): Promise<void> => {
    if (!loadPromise) {
        loadPromise = queryCacheStorage.getItem(STORAGE_KEY).then((saved) => {
            useOutboxStore.setState({ items: saved ? JSON.parse(saved) : [] });
        });
        // If reading failed, let the next call try again.
        loadPromise.catch(() => {
            loadPromise = null;
        });
    }
    return loadPromise;
};

const setItems = async (items: PendingTransaction[]) => {
    useOutboxStore.setState({ items });
    await queryCacheStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

const removeItem = (id: string) =>
    setItems(getItems().filter((item) => item.id !== id));

// ---- Sending ----

type SendResult =
    | { status: "sent" }
    | { status: "rejected"; error: any } // the server refused it: sending it again won't help
    | { status: "retry"; serverReached: boolean }; // unknown result or temporary problem: keep it

// Requests in progress, so the same transaction is never sent twice at the same time.
const sending = new Set<string>();

const send = async ({ id, data }: PendingTransaction): Promise<SendResult> => {
    sending.add(id);
    try {
        await AddTransaction({ ...data, id });
        return { status: "sent" };
    } catch (error: any) {
        // CustomFetch throws the server's JSON body when it answers with an error, and a real
        // Error when there was no usable answer (no connection, timeout, invalid response).
        const statusCode = error instanceof Error ? undefined : error?.statusCode;

        // Already added by an earlier attempt whose response was lost.
        if (statusCode === 409) {
            return { status: "sent" };
        }
        const isTemporary = !statusCode || statusCode >= 500 || [401, 408, 429].includes(statusCode);
        return isTemporary
            ? { status: "retry", serverReached: !!statusCode && statusCode !== 401 }
            : { status: "rejected", error };
    } finally {
        sending.delete(id);
    }
};

// Every list or total that shows transactions must refetch after a change.
const refreshTransactionQueries = () => {
    ["transactions", "summary", "transactions-summary", "search-transactions"].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] })
    );
};

// Saves a new transaction, then tries to send it.
// "sent": the server has it. "queued": saved on the device, it will be sent later.
// Throws the server's error if it was refused, so the form can show it.
export const submitTransaction = async (data: NewTransaction): Promise<"sent" | "queued"> => {
    const userId = getUserId();
    if (!userId) {
        throw new Error("Not logged in");
    }

    await loadOutbox();
    const item: PendingTransaction = { id: generateUuid(), userId, data };

    // Marked before it is saved, so a sync that starts meanwhile doesn't send it too.
    sending.add(item.id);
    let result: SendResult;
    try {
        await setItems([...getItems(), item]);
        if (!onlineManager.isOnline()) {
            return "queued";
        }
        result = await send(item);
    } finally {
        sending.delete(item.id);
    }

    if (result.status === "retry") {
        return "queued";
    }
    await removeItem(item.id);
    if (result.status === "rejected") {
        throw result.error;
    }
    refreshTransactionQueries();
    // Automatic sync is turned off for now (see hooks/useOutbox.ts).
    // syncOutbox(); // The server is reachable: send anything still waiting.
    return "sent";
};

let syncPromise: Promise<void> | null = null;

const runSync = async () => {
    await loadOutbox();
    const userId = getUserId();
    let sentAny = false;

    for (const item of getItems()) {
        // Stop if the connection was lost or the user logged out along the way.
        if (!userId || getUserId() !== userId || !onlineManager.isOnline()) {
            break;
        }
        const isStillQueued = getItems().some(({ id }) => id === item.id);
        if (item.userId !== userId || item.error || !isStillQueued || sending.has(item.id)) {
            continue;
        }

        const result = await send(item);
        if (result.status === "sent") {
            await removeItem(item.id);
            sentAny = true;
        } else if (result.status === "rejected") {
            const message = [result.error?.message].flat().filter(Boolean).join(", ");
            await setItems(getItems().map((other) =>
                other.id === item.id
                    ? { ...other, error: message || "The server refused this transaction." }
                    : other
            ));
        } else if (!result.serverReached) {
            break; // No connection or session: the rest would fail too.
        }
    }

    if (sentAny) {
        refreshTransactionQueries();
    }
};

// Sends the current user's queued transactions, one at a time. Safe to call at any moment.
export const syncOutbox = (): Promise<void> => {
    if (!syncPromise) {
        useOutboxStore.setState({ isSyncing: true });
        syncPromise = runSync()
            .catch((error) => console.log("OUTBOX SYNC FAILED:", error?.message))
            .finally(() => {
                syncPromise = null;
                useOutboxStore.setState({ isSyncing: false });
            });
    }
    return syncPromise;
};

// Deletes a queued transaction without sending it. Ignored while it is being sent.
export const discardPendingTransaction = async (id: string) => {
    if (!sending.has(id)) {
        await removeItem(id);
    }
};

// Deletes all of the current user's queued transactions, except any being sent right now.
export const clearPendingTransactions = async () => {
    const userId = getUserId();
    await loadOutbox();
    await setItems(getItems().filter((item) => item.userId !== userId || sending.has(item.id)));
};
