import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Screen from "../../../components/Screen";
import FormField from "../../../components/FormField";
import TransactionTypeRadio from "../../../components/TransactionTypeRadio";
import { MainTabParamList } from "../../../navigator/types";
import { useColors } from "../../../utilities/Colors";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { useCategories } from "../../../hooks/useCategories";
import { useDeleteTransaction, useUpdateTransaction } from "../hooks/useManageTransaction";
import { TransactionType } from "../../../types/Account";
import { useModalStore } from "../../../components/Modals/useModalStore";
// Same fields and rules as adding a transaction.
import { createTransactionSchema, CreateTransactionFormValues } from "../../AddTransaction/screens/AddTransaction";
import { useThemeStore } from "../../../context/useThemeStore";

type Props = NativeStackScreenProps<MainTabParamList, "ManageTransaction">;

function ManageTransaction({ navigation, route }: Props) {
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    const { transaction } = route.params;

    const { accounts } = useExpenseStore();
    const { data: categories, isLoading } = useCategories();

    const { mutate: updateTransaction, isPending: isUpdating } = useUpdateTransaction(navigation);
    const { mutate: deleteTransaction, isPending: isDeleting } = useDeleteTransaction(navigation);

    const [transactionType, setTransactionType] = useState(transaction.type as TransactionType);

    // Find the transaction's account in the user's accounts so the dropdown starts selected.
    const accountId = transaction.accountId ?? transaction.account?.id;
    const account = accounts?.find((a: any) => a.id === accountId);

    const { control, handleSubmit } = useForm<CreateTransactionFormValues>({
        resolver: zodResolver(createTransactionSchema),
        defaultValues: {
            title: transaction.title,
            amount: String(transaction.amount),
            account: {
                id: account?.id ?? null,
                name: account?.name ?? null,
                type: account?.type ?? null,
                initialBalance: account?.initialBalance ?? null,
                balance: account?.balance ?? null,
            },
            category: {
                id: transaction.category?.id != null ? String(transaction.category.id) : null,
                title: transaction.category?.title ?? null,
            },
            date: new Date(transaction.transactionTime),
            note: transaction.note ?? "",
        },
        mode: "onSubmit",
    });

    // Validate the form first, then ask the user to confirm before sending the update.
    const onSave = handleSubmit((data) => {
        useModalStore.getState().confirm(
            "Save changes?",
            `"${data.title}" will be updated with the new details.`,
            () => updateTransaction({
                id: transaction.id,
                data: {
                    accountId: data.account.id,
                    title: data.title,
                    categoryId: data.category.id,
                    amount: Number(data.amount),
                    type: transactionType,
                    note: data.note,
                    transactionTime: data.date.toISOString(),
                },
            }),
            "Save",
            "confirm",
        );
    });

    // Ask before deleting, since it can't be undone.
    const onDelete = () => {
        useModalStore.getState().confirm(
            "Delete transaction?",
            `"${transaction.title}" will be removed permanently. This can't be undone.`,
            () => deleteTransaction(transaction.id),
            "Delete",
        );
    };

    const busy = isUpdating || isDeleting;

    return (
        <Screen hasAdd={false} title="Manage Transaction" onBack={() => { navigation.goBack() }} onNotificationPress={() => { navigation.navigate('Notifications') }}>
            <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: WINDOW_HEIGHT * 0.1 + 20, flexGrow: 1 }}>
                    {isLoading ? <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <ActivityIndicator size={20} color={Colors.LightMainGreen} />
                    </View> :
                        <View style={{ flex: 1, gap: 20, width: WINDOW_WIDTH - 40, alignSelf: 'center' }}>

                            <TransactionTypeRadio transactionType={transactionType} setTransactionType={setTransactionType} />

                            <Controller
                                control={control}
                                name="date"
                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField fieldType="Date" value={value} onChange={onChange} title="Date" error={error?.message} />
                                )}
                            />

                            <Controller
                                control={control}
                                name="account"
                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField
                                        fieldType="Dropdown"
                                        value={value}
                                        onChange={onChange}
                                        title="Account"
                                        dropdownData={accounts!}
                                        error={error?.message}
                                        dropdownPlaceholder="Select Account"
                                    />
                                )}
                            />

                            <Controller
                                control={control}
                                name="category"
                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField
                                        fieldType="Dropdown"
                                        value={value}
                                        onChange={onChange}
                                        title="Category"
                                        dropdownData={categories}
                                        error={error?.message}
                                        dropdownPlaceholder="Select Category"
                                        dropdownValueKey="title"
                                    />
                                )}
                            />

                            <Controller
                                control={control}
                                name="amount"
                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField fieldType="NumberInput" value={value} onChange={onChange} title="Amount" error={error?.message} />
                                )}
                            />

                            <Controller
                                control={control}
                                name="title"
                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField fieldType="TextInput" value={value} onChange={onChange} title="Title" error={error?.message} />
                                )}
                            />

                            <Controller
                                control={control}
                                name="note"
                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField fieldType="TextArea" value={value} onChange={onChange} title="Note" error={error?.message} containerStyle={{ flex: 1 }} />
                                )}
                            />

                            <View style={{ gap: 12, alignItems: 'center', marginTop: 20 }}>
                                <TouchableOpacity
                                    onPress={onSave}
                                    disabled={busy}
                                    style={{ height: 36, width: 169, borderRadius: 20, backgroundColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center' }}>
                                    {isUpdating ? <ActivityIndicator size={10} color={Colors.DarkGreen} /> : <Text style={{ ...GlobalStyles.textMedium15, color: theme == 'light' ? Colors.Text : Colors.MainGreen }}>Save Changes</Text>}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={onDelete}
                                    disabled={busy}
                                    style={{ height: 36, width: 169, borderRadius: 20, borderWidth: 1, borderColor: Colors.Red, justifyContent: 'center', alignItems: 'center' }}>
                                    {isDeleting ? <ActivityIndicator size={10} color={Colors.Red} /> : <Text style={{ ...GlobalStyles.textMedium15, color: Colors.Red }}>Delete Transaction</Text>}
                                </TouchableOpacity>
                            </View>
                        </View>
                    }
                </ScrollView>
            </View>
        </Screen>
    )
}

export default ManageTransaction
