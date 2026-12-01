import { ThemeName, useThemeStore } from "../context/useThemeStore";

// Same colour names in both themes, so components never need to know which theme is on.
// In dark mode the light surfaces (HoneyDew, LightGreen) become dark, the dark text colours
// (DarkGreen, DarkGreenBar, Text) become light, and the accent colours are shifted slightly
// so the two themes are easy to tell apart.
export const palette = {
    light: {
        MainGreen: '#00D09E',
        LightGreen: '#DFF7E2',
        HoneyDew: '#F1FFF3',
        OceanBlue: '#0068FF',
        LightBlue: '#6DB6FE',
        DarkGreen: '#093030',
        DarkGreenBar: '#0E3E3E',
        Red: '#cd1010',
        Text: '#000000',          // default text colour (used by GlobalStyles)
        // Text: '#F1FFF3',
    },
    dark: {
        MainGreen: '#00B98C',
        LightGreen: '#0E3E3E',
        HoneyDew: '#052224',
        OceanBlue: '#3D8BFF',
        LightBlue: '#4E9EEA',
        DarkGreen: '#DFF7E2',
        DarkGreenBar: '#C5E8CF',
        Red: '#FF5A5A',
        Text: '#F1FFF3',
    },
};

export type ColorPalette = typeof palette.light;

// Returns the palette for the current theme. Re-renders the component when the theme changes.
// Usage inside a component:  const Colors = useColors();
export function useColors(): ColorPalette {
    const theme = useThemeStore((s) => s.theme);
    return palette[theme];
}

export const getPalette = (theme: ThemeName): ColorPalette => palette[theme];
