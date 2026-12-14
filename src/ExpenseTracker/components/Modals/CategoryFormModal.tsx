import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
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
import { getErrorMessage } from "../../hooks/useCategoryMutations";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const MAX_TITLE_LENGTH = 100; // same limit as the API

type CategoryFormModalProps = {
    isVisible: boolean,
    setIsVisible: (val: boolean) => void,
    // "add" shows an empty field; "edit" fills it with initialTitle and shows a Delete button.
    mode: "add" | "edit",
    initialTitle?: string,
    // Saves the title. Throw (or reject) to keep the modal open and show the error inside it.
    onSubmit: (title: string) => Promise<unknown>,
    // Edit mode only. Runs after the modal has closed, so another modal (the confirm) can open.
    onDelete?: () => void,
}

// Add / rename a category. Same card, backdrop, animation and buttons as StatusModal,
// with a text field in place of the message.
function CategoryFormModal({ isVisible, setIsVisible, mode, initialTitle = "", onSubmit, onDelete }: CategoryFormModalProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    const styles = useMemo(() => makeStyles(Colors, GlobalStyles), [Colors, GlobalStyles]);

    const [title, setTitle] = useState(initialTitle);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [focused, setFocused] = useState(false);

    const progress = useSharedValue(0);
    const saveScale = useSharedValue(1);
    const cancelScale = useSharedValue(1);

    // Reset the form and animate in every time the modal opens.
    useEffect(() => {
        if (isVisible) {
            setTitle(initialTitle);
            setError(null);
            setSaving(false);
            progress.value = withSpring(1, { damping: 16, stiffness: 180 });
        }
    }, [isVisible, initialTitle, progress]);

    const finishClose = (deleting: boolean) => {
        setIsVisible(false);
        if (deleting) {
            onDelete?.();
        }
    };

    const closeModal = (deleting = false) => {
        progress.value = withTiming(0, { duration: 180 }, (finished) => {
            if (finished) {
                scheduleOnRN(finishClose, deleting);
            }
        });
    };

    const handleClose = () => {
        if (!saving) closeModal(false);
    };

    const trimmed = title.trim();
    const unchanged = mode === "edit" && trimmed === initialTitle.trim();

    const handleSave = async () => {
        if (saving) return;
        if (!trimmed) {
            setError("Please enter a category name.");
            return;
        }
        if (unchanged) {
            closeModal(false);
            return;
        }
        setSaving(true);
        setError(null);
        try {
            await onSubmit(trimmed);
            setSaving(false);
            closeModal(false);
        } catch (e) {
            setSaving(false);
            setError(getErrorMessage(e));
        }
    };

    const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
    const cardStyle = useAnimatedStyle(() => ({
        opacity: progress.value,
        transform: [{ scale: interpolate(progress.value, [0, 1], [0.9, 1]) }],
    }));
    const iconStyle = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(progress.value, [0.5, 1], [0.4, 1], "clamp") }],
    }));
    const saveStyle = useAnimatedStyle(() => ({
        transform: [{ scale: saveScale.value }],
        opacity: interpolate(saveScale.value, [0.97, 1], [0.85, 1]),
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
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} accessibilityLabel="Close" />
                </Animated.View>

                <Animated.View accessibilityViewIsModal style={[styles.card, cardStyle]}>
                    <Animated.View style={[styles.iconRing, iconStyle]}>
                        <View style={styles.iconCircle}>
                            <Text style={styles.iconText}>{mode === "add" ? "+" : "✎"}</Text>
                        </View>
                    </Animated.View>

                    <Text style={styles.title}>{mode === "add" ? "New Category" : "Edit Category"}</Text>
                    <Text style={styles.message}>
                        {mode === "add" ? "Give your category a name." : "Rename this category or delete it."}
                    </Text>

                    <View style={[styles.inputWrapper, focused && styles.inputFocused, !!error && styles.inputError]}>
                        <TextInput
                            value={title}
                            onChangeText={(val) => {
                                setTitle(val);
                                if (error) setError(null);
                            }}
                            onFocus={() => setFocused(true)}
                            onBlur={() => setFocused(false)}
                            onSubmitEditing={handleSave}
                            autoFocus
                            maxLength={MAX_TITLE_LENGTH}
                            returnKeyType="done"
                            editable={!saving}
                            placeholder="Category name"
                            placeholderTextColor={Colors.LightMainGreen}
                            style={styles.input}
                        />
                    </View>
                    <Text style={styles.errorText} numberOfLines={3}>{error ?? " "}</Text>

                    <View style={styles.buttonRow}>
                        <AnimatedPressable
                            onPress={handleClose}
                            disabled={saving}
                            onPressIn={() => { cancelScale.value = withTiming(0.97, { duration: 100 }); }}
                            onPressOut={() => { cancelScale.value = withTiming(1, { duration: 100 }); }}
                            accessibilityRole="button"
                            style={[styles.button, styles.cancelButton, cancelStyle]}
                        >
                            <Text style={styles.buttonText}>Cancel</Text>
                        </AnimatedPressable>

                        <AnimatedPressable
                            onPress={handleSave}
                            disabled={saving}
                            onPressIn={() => { saveScale.value = withTiming(0.97, { duration: 100 }); }}
                            onPressOut={() => { saveScale.value = withTiming(1, { duration: 100 }); }}
                            accessibilityRole="button"
                            style={[styles.button, styles.saveButton, saveStyle]}
                        >
                            {saving
                                ? <ActivityIndicator color={Colors.DarkGreenText} />
                                : <Text style={[styles.buttonText, styles.saveText]}>{mode === "add" ? "Add" : "Save"}</Text>}
                        </AnimatedPressable>
                    </View>

                    {mode === "edit" && onDelete ? (
                        <Pressable
                            onPress={() => !saving && closeModal(true)}
                            accessibilityRole="button"
                            hitSlop={8}
                            style={({ pressed }) => [styles.deleteButton, pressed && { opacity: 0.6 }]}
                        >
                            <Text style={styles.deleteText}>Delete category</Text>
                        </Pressable>
                    ) : null}
                </Animated.View>
            </KeyboardAvoidingView>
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
        backgroundColor: "rgba(9, 48, 48, 0.45)",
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
        backgroundColor: "rgba(0, 208, 158, 0.15)",
    },
    iconCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: Colors.LightMainGreen,
    },
    iconText: {
        ...GlobalStyles.textBold24,
        color: Colors.IconHoneyDew,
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
        marginBottom: 20,
    },
    inputWrapper: {
        alignSelf: "stretch",
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.LightGreen,
        borderWidth: 1.5,
        borderColor: "transparent",
        justifyContent: "center",
    },
    inputFocused: {
        borderColor: Colors.LightMainGreen,
    },
    inputError: {
        borderColor: Colors.Red,
    },
    input: {
        ...GlobalStyles.textMedium15,
        // LightGreen stays light in both themes, so the text stays dark.
        color: Colors.DarkGreenText,
        paddingHorizontal: 20,
        height: "100%",
    },
    errorText: {
        ...GlobalStyles.textRegular12,
        color: Colors.Red,
        alignSelf: "stretch",
        marginTop: 6,
        marginBottom: 14,
        marginHorizontal: 12,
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
        justifyContent: "center",
        alignItems: "center",
    },
    cancelButton: {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: Colors.DarkGreen,
    },
    saveButton: {
        backgroundColor: Colors.LightMainGreen,
    },
    buttonText: {
        ...GlobalStyles.textSemiBold15,
        color: Colors.DarkGreen,
    },
    saveText: {
        color: Colors.DarkGreenText,
    },
    deleteButton: {
        marginTop: 16,
        paddingVertical: 4,
    },
    deleteText: {
        ...GlobalStyles.textSemiBold15,
        color: Colors.Red,
    },
});

export default CategoryFormModal;
