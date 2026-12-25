import { useEffect, useMemo } from "react";
// import { AppState } from "react-native";
// import { onlineManager } from "@tanstack/react-query";
import { useExpenseStore } from "../context/useTransactionStore";
import { loadOutbox, /* syncOutbox, */ useOutboxStore } from "../networking/transactionOutbox";

// Mounted once in App.tsx. Loads the saved queue, so the sync icon and the Pending Transactions
// screen know what is waiting.
//
// Automatic sync is turned off for now: transactions are sent only from "Sync all". To turn it back
// on, uncomment the code below, the imports above, and syncOutbox() in submitTransaction
// (networking/transactionOutbox.ts). It sends the queue on launch, after login, when the connection
// returns, and when the app comes back to the foreground.
export const useOutboxSync = () => {
    useEffect(() => {
        loadOutbox().catch((error) => console.log("OUTBOX LOAD FAILED:", error?.message));
    }, []);

    // const userId = useExpenseStore((state) => state.user?.id);
    //
    // useEffect(() => {
    //     if (!userId) {
    //         return;
    //     }
    //     syncOutbox();
    //
    //     const unsubscribe = onlineManager.subscribe((online) => {
    //         if (online) {
    //             syncOutbox();
    //         }
    //     });
    //     const appState = AppState.addEventListener("change", (state) => {
    //         if (state === "active") {
    //             syncOutbox();
    //         }
    //     });
    //     return () => {
    //         unsubscribe();
    //         appState.remove();
    //     };
    // }, [userId]);
};

// The logged-in user's transactions that the server doesn't have yet.
export const usePendingTransactions = () => {
    const userId = useExpenseStore((state) => state.user?.id);
    const items = useOutboxStore((state) => state.items);
    return useMemo(() => items.filter((item) => item.userId === userId), [items, userId]);
};
