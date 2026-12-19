import { useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";

// True while the device is connected. Re-renders the component when that changes.
// Reads React Query's onlineManager, which NetInfo keeps up to date (see networking/config/queryClient.ts),
// so the UI and the cache always agree on whether the app is offline.
export function useIsOnline(): boolean {
    return useSyncExternalStore(
        // Safe to pass directly: React Query binds subscribe in its constructor. Passing the same
        // function every render also stops React from unsubscribing and subscribing again.
        onlineManager.subscribe,
        // isOnline is not bound, so it must be called on onlineManager, not passed directly.
        () => onlineManager.isOnline(),
    );
}
