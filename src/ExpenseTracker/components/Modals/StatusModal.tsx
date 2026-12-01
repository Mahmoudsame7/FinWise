import { useEffect, useMemo } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { WINDOW_WIDTH } from "../../utilities/Constants";
import { ColorPalette, useColors } from "../../utilities/Colors";
import { GlobalStylesType, useGlobalStyles } from "../../utilities/GlobalStyles";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type StatusModalVariant = "success" | "error" | "danger" | "confirm";

// Everything that differs between the modal kinds. Built from the current theme's colours.
const getVariants = (Colors: ColorPalette) => ({
    success: {
        icon: "✓",
        color: Colors.MainGreen,
        ringColor: "rgba(0, 208, 158, 0.15)", // Colors.MainGreen at 15%
        fallbackMessage: "Done.",
        buttonColor: Colors.MainGreen,
        buttonTextColor: Colors.DarkGreen,
    },
    error: {
        icon: "!",
        color: Colors.Red,
        ringColor: "rgba(205, 16, 16, 0.12)", // Colors.Red at 12%
        fallbackMessage: "Something went wrong. Please try again.",
        buttonColor: Colors.MainGreen,
        buttonTextColor: Colors.DarkGreen,
    },
    // For non-destructive confirmations such as saving changes: green main button.
    confirm: {
        icon: "?",
        color: Colors.MainGreen,
        ringColor: "rgba(0, 208, 158, 0.15)", // Colors.MainGreen at 15%
        fallbackMessage: "Are you sure?",
        buttonColor: Colors.MainGreen,
        buttonTextColor: Colors.DarkGreen,
    },
    // For destructive confirmations such as delete: red main button.
    danger: {
        icon: "!",
        color: Colors.Red,
        ringColor: "rgba(205, 16, 16, 0.12)", // Colors.Red at 12%
        fallbackMessage: "Are you sure? This can't be undone.",
        buttonColor: Colors.Red,
        buttonTextColor: "white",
    },
});

export type StatusModalProps = {
    variant: StatusModalVariant,
    isVisible: boolean,
    setIsVisible: (val: boolean) => void,
    content: string,
    title: string,
    buttonText: string,
    // When set, a second "cancel" button is shown next to the main one.
    cancelText?: string,
    // Runs after the modal closes, only when the main button was pressed.
    onConfirm?: () => void,
}

// Shared card used by SuccessModal, FailureModal and ConfirmModal: icon, title, message and one or two buttons.
function StatusModal({ variant, isVisible, setIsVisible, content, title, buttonText, cancelText, onConfirm }: StatusModalProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    // Rebuilt only when the theme changes.
    const styles = useMemo(() => makeStyles(Colors, GlobalStyles), [Colors, GlobalStyles]);
    const theme = getVariants(Colors)[variant];

    // One value drives the open/close animation: 0 = hidden, 1 = fully shown.
    const progress = useSharedValue(0);
    // Button scales while they are being pressed.
    const buttonScale = useSharedValue(1);
    const cancelScale = useSharedValue(1);

    // Animate in when the modal appears.
    useEffect(() => {
        if (isVisible) {
            progress.value = withSpring(1, { damping: 16, stiffness: 180 });
        }
    }, [isVisible, progress]);

    // Runs on the JS thread once the close animation ends.
    const finishClose = (confirmed: boolean) => {
        setIsVisible(false);
        if (confirmed) {
            onConfirm?.();
        }
    };

    // Animate out first, then hide the modal (and confirm, if the main button was pressed).
    // The callback runs on the UI thread, so scheduleOnRN hands finishClose back to the JS thread.
    const closeModal = (confirmed: boolean) => {
        progress.value = withTiming(0, { duration: 180 }, (finished) => {
            if (finished) {
                scheduleOnRN(finishClose, confirmed);
            }
        });
    };
    const handleClose = () => closeModal(false);
    const handleConfirm = () => closeModal(true);

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: progress.value,
    }));

    const cardStyle = useAnimatedStyle(() => ({
        opacity: progress.value,
        transform: [{ scale: interpolate(progress.value, [0, 1], [0.9, 1]) }],
    }));

    // The icon pops in slightly after the card.
    const iconStyle = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(progress.value, [0.5, 1], [0.4, 1], "clamp") }],
    }));

    const buttonStyle = useAnimatedStyle(() => ({
        transform: [{ scale: buttonScale.value }],
        opacity: interpolate(buttonScale.value, [0.97, 1], [0.85, 1]),
    }));

    const cancelStyle = useAnimatedStyle(() => ({
        transform: [{ scale: cancelScale.value }],
        opacity: interpolate(cancelScale.value, [0.97, 1], [0.85, 1]),
    }));

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={handleClose} // Android back button
        >
            <View style={styles.container}>
                {/* Dimmed background; tapping it closes the modal */}
                <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} accessibilityLabel="Close" />
                </Animated.View>

                <Animated.View
                    accessibilityRole="alert"
                    accessibilityViewIsModal
                    style={[styles.card, cardStyle]}
                >
                    {/* Icon inside a soft ring of the variant's colour */}
                    <Animated.View style={[styles.iconRing, { backgroundColor: theme.ringColor }, iconStyle]}>
                        <View style={[styles.iconCircle, { backgroundColor: theme.color }]}>
                            <Text style={styles.iconText}>{theme.icon}</Text>
                        </View>
                    </Animated.View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{content || theme.fallbackMessage}</Text>

                    <View style={styles.buttonRow}>
                        {cancelText ? (
                            <AnimatedPressable
                                onPress={handleClose}
                                onPressIn={() => { cancelScale.value = withTiming(0.97, { duration: 100 }); }}
                                onPressOut={() => { cancelScale.value = withTiming(1, { duration: 100 }); }}
                                accessibilityRole="button"
                                style={[styles.button, styles.cancelButton, cancelStyle]}
                            >
                                <Text style={styles.buttonText}>{cancelText}</Text>
                            </AnimatedPressable>
                        ) : null}

                        <AnimatedPressable
                            onPress={handleConfirm}
                            onPressIn={() => { buttonScale.value = withTiming(0.97, { duration: 100 }); }}
                            onPressOut={() => { buttonScale.value = withTiming(1, { duration: 100 }); }}
                            accessibilityRole="button"
                            style={[styles.button, { backgroundColor: theme.buttonColor }, buttonStyle]}
                        >
                            <Text style={[styles.buttonText, { color: theme.buttonTextColor }]}>{buttonText}</Text>
                        </AnimatedPressable>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
}

const makeStyles = (Colors: ColorPalette, GlobalStyles: GlobalStylesType) => StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    backdrop: {
        backgroundColor: "rgba(9, 48, 48, 0.45)", // Colors.DarkGreen at 45%
    },
    card: {
        width: Math.min(WINDOW_WIDTH - 48, 360),
        backgroundColor: Colors.HoneyDew,
        borderRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 24,
        alignItems: "center",
        shadowColor: Colors.DarkGreen,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 12,
    },
    iconRing: {
        width: 76,
        height: 76,
        borderRadius: 38,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 18,
    },
    iconCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        justifyContent: "center",
        alignItems: "center",
    },
    iconText: {
        ...GlobalStyles.textBold24,
        color: "white",
    },
    title: {
        ...GlobalStyles.textBold20,
        color: Colors.DarkGreen,
        textAlign: "center",
        marginBottom: 8,
    },
    message: {
        ...GlobalStyles.textRegular15,
        color: Colors.DarkGreenBar,
        opacity: 0.75,
        textAlign: "center",
        lineHeight: 22,
        marginBottom: 24,
    },
    buttonRow: {
        alignSelf: "stretch",
        flexDirection: "row",
        gap: 12,
    },
    button: {
        flex: 1,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.MainGreen,
        justifyContent: "center",
        alignItems: "center",
    },
    cancelButton: {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: Colors.DarkGreen,
    },
    buttonText: {
        ...GlobalStyles.textSemiBold15,
        color: Colors.DarkGreen,
    },
});

export default StatusModal;
