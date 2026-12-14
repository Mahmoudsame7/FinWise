import * as Keychain from "react-native-keychain";

// Small key/value wrapper around react-native-keychain, with the same getItem / setItem /
// removeItem shape the app used with react-native-encrypted-storage.
//
// Keychain stores one username + password pair per "service", so each key gets its own
// service and the value goes in the password field.
// iOS: saved in the Keychain. Android: encrypted with a key held in the Android Keystore.

const SERVICE_PREFIX = "finwise.";

const serviceFor = (key: string) => `${SERVICE_PREFIX}${key}`;

const SecureStorage = {
    async setItem(key: string, value: string): Promise<void> {
        const result = await Keychain.setGenericPassword(key, value, { service: serviceFor(key) });
        if (!result) {
            throw new Error(`SecureStorage: could not save "${key}"`);
        }
    },

    // Returns null when nothing is saved under the key, like EncryptedStorage did.
    async getItem(key: string): Promise<string | null> {
        const credentials = await Keychain.getGenericPassword({ service: serviceFor(key) });
        return credentials ? credentials.password : null;
    },

    async removeItem(key: string): Promise<void> {
        await Keychain.resetGenericPassword({ service: serviceFor(key) });
    },
};

export default SecureStorage;
