// Polyfills crypto.getRandomValues, which React Native doesn't have.
import "react-native-get-random-values";

declare const crypto: { getRandomValues<T extends ArrayBufferView>(array: T): T };

// Random (version 4) UUID, e.g. "3f2b8c1e-9d4a-4c7b-8f21-0a6d5e7c9b13".
export const generateUuid = (): string => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // standard variant
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
};
