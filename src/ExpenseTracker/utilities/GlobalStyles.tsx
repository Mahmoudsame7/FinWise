import { useThemeStore } from "../context/useThemeStore";
import { ColorPalette, palette } from "./Colors";

// Text styles. Each one carries the theme's default text colour, so text stays readable in dark mode.
// A `color` written AFTER the spread still overrides it: { ...GlobalStyles.textMedium15, color: 'red' }
export const buildGlobalStyles = (colors: ColorPalette) => ({
    title: {
        fontFamily: 'Poppins-SemiBold',
        fontSize: 20,
        color: colors.Text,
        // lineHeight: 22,
    },
    textLight13: {
        fontFamily: 'Poppins-Light',
        fontSize: 13,
        color: colors.Text,
    },
    textRegular12: {
        fontFamily: 'Poppins-Regular',
        fontSize: 12,
        color: colors.Text,
    },
    textRegular15: {
        fontFamily: 'Poppins-Regular',
        fontSize: 15,
        color: colors.Text,
    },
    textRegular17: {
        fontFamily: 'Poppins-Regular',
        fontSize: 17,
        color: colors.Text,
    },
    textMedium13: {
        fontFamily: 'Poppins-Medium',
        fontSize: 13,
        color: colors.Text,
    },
    textMedium15: {
        fontFamily: 'Poppins-Medium',
        fontSize: 15,
        color: colors.Text,
    },
    textSemiBold12: {
        fontFamily: 'Poppins-SemiBold',
        fontSize: 12,
        color: colors.Text,
    },
    textSemiBold15: {
        fontFamily: 'Poppins-SemiBold',
        fontSize: 15,
        color: colors.Text,
    },
    textSemiBold20: {
        fontFamily: 'Poppins-SemiBold',
        fontSize: 20,
        color: colors.Text,
    },
    textBold20: {
        fontFamily: 'Poppins-Bold',
        fontSize: 20,
        color: colors.Text,
    },
    textBold24: {
        fontFamily: 'Poppins-Bold',
        fontSize: 24,
        color: colors.Text,
    },
});

export type GlobalStylesType = ReturnType<typeof buildGlobalStyles>;

// Built once per theme, so the hook returns the same object on every render.
const stylesByTheme = {
    light: buildGlobalStyles(palette.light),
    dark: buildGlobalStyles(palette.dark),
};

// Usage inside a component:  const GlobalStyles = useGlobalStyles();
export function useGlobalStyles(): GlobalStylesType {
    const theme = useThemeStore((s) => s.theme);
    return stylesByTheme[theme];
}
