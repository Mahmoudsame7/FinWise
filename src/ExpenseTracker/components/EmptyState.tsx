import { ReactNode } from "react"
import { Text, View } from "react-native"
import { useColors } from "../utilities/Colors";
import { useGlobalStyles } from "../utilities/GlobalStyles";

type EmptyStateProps = {
    icon: ReactNode,   // e.g. <TransactionsSvg width={40} height={40} />
    title: string,
    message?: string,
}

// Centered icon + title + hint, shown when a list has nothing to display.
// Use it as a FlatList's ListEmptyComponent, with contentContainerStyle={{ flexGrow: 1 }} so it can center.
function EmptyState({ icon, title, message }: EmptyStateProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, paddingVertical: 30 }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.LightGreen, justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                {icon}
            </View>
            <Text style={{ ...GlobalStyles.textSemiBold15, color: Colors.DarkGreen, textAlign: 'center' }}>
                {title}
            </Text>
            {message ? (
                <Text style={{ ...GlobalStyles.textRegular12, color: Colors.DarkGreenBar, opacity: 0.7, textAlign: 'center', marginTop: 6 }}>
                    {message}
                </Text>
            ) : null}
        </View>
    )
}

export default EmptyState
