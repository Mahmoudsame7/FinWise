import { Text } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { WifiSquare } from "iconsax-react-nativejs";
import { useColors } from "../utilities/Colors";
import { useGlobalStyles } from "../utilities/GlobalStyles";
import { useIsOnline } from "../hooks/useIsOnline";

// Small bar under the screen header while the app is offline. Rendered by the shared Screen
// component, so it appears on every screen. Hides itself when the connection is back.
function OfflineBanner() {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    const isOnline = useIsOnline();

    if (isOnline) {
        return null;
    }

    return (
        <Animated.View
            entering={FadeInUp}
            // No exiting animation: it runs while the "Back online" modal opens, and on iOS the
            // modal can interrupt it and leave the banner stuck on screen. It just disappears.
            accessibilityRole="alert"
            accessibilityLabel="You're offline. Showing saved data."
            style={{
                flexDirection: "row",
                alignItems: "center",
                alignSelf: "center",
                gap: 6,
                marginTop: 8,
                paddingVertical: 6,
                paddingHorizontal: 14,
                borderRadius: 14,
                // DarkGreen and HoneyDew swap in dark mode, so this stays readable in both themes.
                backgroundColor: Colors.DarkGreen,
            }}
        >
            <WifiSquare size={16} color={Colors.HoneyDew} />
            <Text style={{ ...GlobalStyles.textMedium13, color: Colors.HoneyDew }}>
                You're offline · Showing saved data
            </Text>
        </Animated.View>
    );
}

export default OfflineBanner;
