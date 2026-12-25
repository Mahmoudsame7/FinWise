import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useColors } from "../../utilities/Colors";
import { useGlobalStyles } from "../../utilities/GlobalStyles";

// Covers the screen with a spinner while transactions are being sent. It has no buttons: it goes
// away by itself.
//
// It is a plain overlay, not a React Native <Modal>, because another modal may open as soon as it
// closes, and iOS can fail to open one <Modal> while another is closing. Render it last, inside a
// full-screen View.
function SyncingModal() {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    return (
        <View
            accessibilityViewIsModal
            style={[StyleSheet.absoluteFill, { zIndex: 200, backgroundColor: "rgba(9, 48, 48, 0.45)", justifyContent: "center", alignItems: "center" }]}
        >
            <View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel="Syncing your transactions"
                style={{ width: 260, backgroundColor: Colors.HoneyDew, borderRadius: 28, padding: 28, alignItems: "center" }}
            >
                <ActivityIndicator size="large" color={Colors.LightMainGreen} />
                <Text style={{ ...GlobalStyles.textBold20, color: Colors.DarkGreen, marginTop: 18 }}>Syncing</Text>
                <Text style={{ ...GlobalStyles.textRegular15, color: Colors.DarkGreenBar, textAlign: "center", marginTop: 8 }}>
                    Sending your transactions…
                </Text>
            </View>
        </View>
    );
}

export default SyncingModal;
