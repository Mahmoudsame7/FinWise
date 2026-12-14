// networking/auth/TokenManager.ts

import SecureStorage from "../../utilities/SecureStorage";

type LogoutCallback = () => void;

let onLogout: LogoutCallback | null = null;

let accessToken: string | null = null;
let refreshToken: string | null = null;

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

export const TokenManager = {

    async initialize() {
        accessToken = await SecureStorage.getItem(ACCESS_TOKEN_KEY);
        refreshToken = await SecureStorage.getItem(REFRESH_TOKEN_KEY);
    },

    async setTokens(
        newAccessToken: string,
        newRefreshToken: string
    ) {
        accessToken = newAccessToken;
        refreshToken = newRefreshToken;

        await SecureStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
        await SecureStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)

        // await SecureStorage.multiSet([
        //     [ACCESS_TOKEN_KEY, newAccessToken],
        //     [REFRESH_TOKEN_KEY, newRefreshToken],
        // ]);
    },

    getAccessToken() {
        return accessToken;
    },

    getRefreshToken() {
        return refreshToken;
    },

    async clear() {
        accessToken = null;
        refreshToken = null;

        await SecureStorage.removeItem(ACCESS_TOKEN_KEY);
        await SecureStorage.removeItem(REFRESH_TOKEN_KEY);
    },

    setLogoutCallback(callback: LogoutCallback) {
        onLogout = callback;
    },

    async logout() {
        // await this.clear();

        if (onLogout) {
            console.log('log out called')
            onLogout();
        }
    },
};