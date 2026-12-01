import { create } from "zustand";
import { Appearance } from "react-native";
import EncryptedStorage from "react-native-encrypted-storage";

export type ThemeName = "light" | "dark";

const THEME_KEY = "THEME";

type ThemeStore = {
    theme: ThemeName;
    // Flips between light and dark and remembers the choice.
    toggleTheme: () => void;
    // Reads the saved choice on app start (falls back to the system theme).
    loadTheme: () => Promise<void>;
};

export const useThemeStore = create<ThemeStore>((set, get) => ({
    // Until the saved choice is loaded, follow the phone's setting.
    theme: Appearance.getColorScheme() === "dark" ? "dark" : "light",

    toggleTheme: () => {
        const next: ThemeName = get().theme === "dark" ? "light" : "dark";
        set({ theme: next });
        EncryptedStorage.setItem(THEME_KEY, next).catch(() => {});
    },

    loadTheme: async () => {
        try {
            const saved = await EncryptedStorage.getItem(THEME_KEY);
            if (saved === "light" || saved === "dark") {
                set({ theme: saved });
            }
        } catch {
            // Keep the system theme if storage can't be read.
        }
    },
}));
