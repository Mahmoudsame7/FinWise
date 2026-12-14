import { ThemeName, useThemeStore } from "../context/useThemeStore";

// Same colour names in both themes, so components never need to know which theme is on.
// In dark mode the light surfaces (HoneyDew, LightGreen) become dark, the dark text colours
// (DarkGreen, DarkGreenBar, Text) become light, and the accent colours are shifted slightly
// so the two themes are easy to tell apart.
export const palette = {
    light: {
        MainGreen: '#00D09E',
        LightMainGreen: '#00D09E',
        LightGreen: '#DFF7E2',
        DarkLightGreen:'rgba(14, 62, 62, 1)',
        HoneyDew: '#F1FFF3',
        IconHoneyDew: '#F1FFF3',
        OceanBlue: '#0068FF',
        LightBlue: '#6DB6FE',
        DarkGreen: '#093030',
        DarkGreenBar: '#0E3E3E',
        DarkGreenText: '#0E3E3E',
        Red: '#cd1010',
        Text: '#000000',          // default text colour (used by GlobalStyles)
        // Pie chart slices, in order (category share chart on Analysis).
        PieSlices: ['#00D09E', '#0068FF', '#6DB6FE', '#FFB020', '#FF6B6B', '#9B6DFF', '#0E3E3E', '#F17FC4'],
    },
    dark: {
        MainGreen: '#052224',
        LightMainGreen: '#00D09E',
        LightGreen: '#DFF7E2',
        DarkLightGreen:'rgba(14, 62, 62, 1)',
        HoneyDew: 'rgba(9, 48, 48, 1)',
        IconHoneyDew: '#F1FFF3',
        OceanBlue: '#0068FF',
        LightBlue: '#6DB6FE',
        DarkGreen: '#DFF7E2',
        DarkGreenBar: '#C5E8CF',
        DarkGreenText: '#0E3E3E',
        Red: '#FF5A5A',
        Text: '#F1FFF3',
        PieSlices: ['#00D09E', '#3D8BFF', '#8CC8FF', '#FFC14D', '#FF7A7A', '#B08CFF', '#C5E8CF', '#F59BD0'],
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
