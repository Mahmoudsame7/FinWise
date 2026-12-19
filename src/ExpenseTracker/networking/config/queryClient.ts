import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { onlineManager, QueryClient } from "@tanstack/react-query";
import { PersistQueryClientOptions } from "@tanstack/react-query-persist-client";
import { queryCacheStorage } from "./QueryCacheStorage";

// The app's single QueryClient. It lives outside App so re-renders don't replace it (and its cache).

// How long cached data is kept, in memory and on disk, without being used.
const CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Must be at least maxAge, or queries are dropped before they are saved.
            gcTime: CACHE_MAX_AGE,
        },
    },
});

const queryPersister = createAsyncStoragePersister({
    storage: queryCacheStorage,
    key: "FINWISE_QUERY_CACHE",
    throttleTime: 1000,
});

export const persistOptions: Omit<PersistQueryClientOptions, "queryClient"> = {
    persister: queryPersister,
    maxAge: CACHE_MAX_AGE,
    // Change this when the shape of cached API data changes, so old caches are thrown away.
    buster: "1",
};

// Connected, unless NetInfo knows otherwise. Its first values can be null ("unknown").
export const isOnline = (state: NetInfoState) =>
    state.isConnected !== false && state.isInternetReachable !== false;

// React Native has no browser "online" event, so React Query learns about the connection from
// NetInfo. Offline, queries pause instead of failing, and refetch when the connection returns.
onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => setOnline(isOnline(state)))
);

// Removes all cached data, in memory and on disk. Called on logout so the next user can't see it.
export const clearQueryCache = async () => {
    queryClient.clear();
    await queryPersister.removeClient();
};
