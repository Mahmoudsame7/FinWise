import { useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Refresh2 } from "iconsax-react-nativejs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import EmptyState from "../../../components/EmptyState";
import { useModalStore } from "../../../components/Modals/useModalStore";
import SyncingModal from "../../../components/Modals/SyncingModal";
import Screen from "../../../components/Screen";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { useIsOnline } from "../../../hooks/useIsOnline";
import { usePendingTransactions } from "../../../hooks/useOutbox";
import { MainTabParamList } from "../../../navigator/types";
import {
    clearPendingTransactions,
    discardPendingTransaction,
    PendingTransaction,
    syncOutbox,
    useOutboxStore,
} from "../../../networking/transactionOutbox";
import { TransactionType } from "../../../types/Account";
import { useColors } from "../../../utilities/Colors";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { formatMoney } from "../../../utilities/QueryHelpers";

type Props = NativeStackScreenProps<MainTabParamList, "PendingTransactions">;

const confirmDiscard = ({ id, data }: PendingTransaction) =>
    useModalStore.getState().confirm(
        "Discard Transaction",
        `"${data.title}" hasn't been sent and will be deleted from this device.`,
        () => { discardPendingTransaction(id); },
        "Discard",
    );

const confirmClear = (count: number) =>
    useModalStore.getState().confirm(
        "Clear All",
        `${count} transaction(s) haven't been sent and will be deleted from this device.`,
        () => { clearPendingTransactions(); },
        "Clear all",
    );

// The spinner stays at least this long, so a fast sync doesn't just flash.
const MIN_SPINNER_MS = 600;

// Sends everything that is waiting. The list updates by itself; only say something if some are left.
const syncAll = async (setIsSpinnerVisible: (visible: boolean) => void) => {
    setIsSpinnerVisible(true);
    await Promise.all([
        syncOutbox(),
        new Promise<void>((resolve) => setTimeout(() => resolve(), MIN_SPINNER_MS)),
    ]);
    setIsSpinnerVisible(false);

    const userId = useExpenseStore.getState().user?.id;
    const isLeft = useOutboxStore.getState().items.some((item) => item.userId === userId && !item.error);
    if (isLeft) {
        useModalStore.getState().show(
            "failure",
            "Some transactions couldn't be sent. They are still saved, so you can try again.",
            "Sync Not Finished",
        );
    }
};

// Transactions saved on the device that the server doesn't have yet.
function PendingTransactionsScreen({ navigation }: Props) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    const safeAreaInsets = useSafeAreaInsets();
    const isOnline = useIsOnline();
    const isSyncing = useOutboxStore((state) => state.isSyncing);
    const pending = usePendingTransactions();
    const [isSpinnerVisible, setIsSpinnerVisible] = useState(false);

    // The ones the server refused are not sent again, so they can only be discarded.
    const hasWaiting = pending.some((item) => !item.error);
    const canSync = isOnline && hasWaiting && !isSyncing;
    const canClear = pending.length > 0 && !isSyncing;

    return (
        <View style={{ flex: 1 }}>
            <Screen title="Pending Transactions" hasNotificationBtn={false} onBack={() => navigation.goBack()}>
                <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20, paddingHorizontal: 20 }}>
                    {pending.length > 0 && (
                        <Text style={{ ...GlobalStyles.textRegular12, color: Colors.DarkGreenBar, textAlign: "center" }}>
                            Not included in your totals until they are sent.
                        </Text>
                    )}

                    <FlatList
                        data={pending}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ flexGrow: 1, paddingVertical: 10 }}
                        ListEmptyComponent={
                            <EmptyState
                                icon={<Refresh2 size={36} color={Colors.DarkGreenText} />}
                                title="Everything is synced"
                                message="Transactions you add while offline wait here until you sync them."
                            />
                        }
                        renderItem={({ item }) => (
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 }}>
                                <View style={{ flex: 1 }}>
                                    <Text numberOfLines={1} style={{ ...GlobalStyles.textMedium15, color: Colors.DarkGreen }}>{item.data.title}</Text>
                                    <Text style={{ ...GlobalStyles.textRegular12, color: item.error ? Colors.Red : Colors.DarkGreenBar }}>
                                        {item.error ? `Couldn't be added: ${item.error}` : "Waiting to be sent"}
                                    </Text>
                                </View>
                                <Text style={{ ...GlobalStyles.textMedium15, color: Colors.DarkGreen }}>
                                    {formatMoney(item.data.amount, item.data.type === TransactionType.INCOME ? "" : "-")}
                                </Text>
                                <TouchableOpacity
                                    onPress={() => confirmDiscard(item)}
                                    disabled={isSyncing}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Discard ${item.data.title}`}
                                    hitSlop={8}
                                    style={{ opacity: isSyncing ? 0.4 : 1 }}
                                >
                                    <Text style={{ ...GlobalStyles.textMedium13, color: Colors.Red }}>Discard</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    />

                    {pending.length > 0 && (
                        <View style={{ gap: 10, paddingTop: 10, paddingBottom: safeAreaInsets.bottom + 10 }}>
                            {!isOnline && hasWaiting && (
                                <Text style={{ ...GlobalStyles.textRegular12, color: Colors.DarkGreenBar, textAlign: "center" }}>
                                    You can sync when you're back online.
                                </Text>
                            )}
                            <View style={{ flexDirection: "row", gap: 15 }}>
                                <TouchableOpacity
                                    onPress={() => confirmClear(pending.length)}
                                    disabled={!canClear}
                                    accessibilityRole="button"
                                    style={{ flex: 1, height: 45, borderRadius: 30, borderWidth: 1, borderColor: Colors.Red, justifyContent: "center", alignItems: "center", opacity: canClear ? 1 : 0.4 }}
                                >
                                    <Text style={{ ...GlobalStyles.textMedium15, color: Colors.Red }}>Clear all</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => syncAll(setIsSpinnerVisible)}
                                    disabled={!canSync}
                                    accessibilityRole="button"
                                    accessibilityLabel="Sync all"
                                    accessibilityState={{ disabled: !canSync, busy: isSyncing }}
                                    style={{ flex: 1, height: 45, borderRadius: 30, backgroundColor: Colors.LightMainGreen, justifyContent: "center", alignItems: "center", opacity: canSync ? 1 : 0.4 }}
                                >
                                    <Text style={{ ...GlobalStyles.textMedium15, color: Colors.DarkGreenText }}>Sync all</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </View>
            </Screen>
            {isSpinnerVisible && <SyncingModal />}
        </View>
    );
}

export default PendingTransactionsScreen;
