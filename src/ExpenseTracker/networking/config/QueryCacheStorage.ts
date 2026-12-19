// Polyfills crypto.getRandomValues, used to generate the encryption key below.
import "react-native-get-random-values";
import { createMMKV, deleteMMKV, MMKV } from "react-native-mmkv";
import SecureStorage from "../../utilities/SecureStorage";

// Encrypted on-disk storage for the React Query cache (see queryClient.ts).
//
// The cache can grow to megabytes, which is too much for Keychain, so it goes in MMKV encrypted
// with AES-256. Only the encryption key is kept in Keychain, through SecureStorage.

// Added by react-native-get-random-values; React Native's types don't include it.
declare const crypto: { getRandomValues<T extends ArrayBufferView>(array: T): T };

const STORAGE_ID ="finwise-query-cache";
const ENCRYPTION_KEY_NAME = "query_cache_key";

// MMKV takes the AES-256 key as a 32-character string. Each character holds 6 random bits.
const KEY_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

const generateEncryptionKey = (): string => {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => KEY_ALPHABET[byte & 63]).join("");
};

// Returns this install's encryption key from Keychain, creating and saving one the first time.
const getOrCreateEncryptionKey = async (): Promise<string> => {
    const savedKey = await SecureStorage.getItem(ENCRYPTION_KEY_NAME);
    if (savedKey) {
        return savedKey;
    }

    // No key: either first launch, or Keychain was reset. A cache left from before can't be
    // decrypted without its old key, so delete it and start empty.
    deleteMMKV(STORAGE_ID);

    const newKey = generateEncryptionKey();
    await SecureStorage.setItem(ENCRYPTION_KEY_NAME, newKey);
    return newKey;
};

const openStorage = async (): Promise<MMKV> => {
    const encryptionKey = await getOrCreateEncryptionKey();
    return createMMKV({ id: STORAGE_ID, encryptionKey, encryptionType: "AES-256" });
};

// Shared by all callers, so the storage is opened only once.
let storagePromise: Promise<MMKV> | null = null;

const getStorage = (): Promise<MMKV> => {
    if (!storagePromise) {
        storagePromise = openStorage();

        // If Keychain failed, forget the failed attempt so the next call tries again.
        storagePromise.catch(() => {
            storagePromise = null;
        });
    }
    return storagePromise;
};

// The getItem / setItem / removeItem shape the React Query async persister expects.
export const queryCacheStorage = {
    async getItem(key: string): Promise<string | null> {
        return (await getStorage()).getString(key) ?? null;
    },

    async setItem(key: string, value: string): Promise<void> {
        (await getStorage()).set(key, value);
    },

    async removeItem(key: string): Promise<void> {
        (await getStorage()).remove(key);
    },
};
