import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Screen from "../../../components/Screen"
import { CategoriesParamList, MainTabParamList } from "../../../navigator/types";
import { CompositeScreenProps } from '@react-navigation/native';
import { ActivityIndicator, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useColors } from "../../../utilities/Colors";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import CalendarSvg from "../../../assets/svg/CalendarSvg";
import { useState } from "react";
import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import CategoriesDropdown from "../../../components/CategoriesDropdown";
import FormField from "../../../components/FormField";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { Account, AccountType, TransactionType } from "../../../types/Account";
import { useCategories } from "../../../hooks/useCategories";
import { useAddTransaction } from "../../../hooks/useAddTransaction";
import z from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useThemeStore } from "../../../context/useThemeStore";


type Props = CompositeScreenProps<
  NativeStackScreenProps<CategoriesParamList, "AddExpense">,
  NativeStackScreenProps<MainTabParamList>
>;

export const createTransactionSchema = z
    .object({
        title: z.string().trim().min(1, "Title is required"),
        amount: z.string().trim().min(1, "Amount is required").refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
            message: "Amount must be a valid positive number",
        }),
        account: z.object({
            id: z.string().nullable(),
            name: z.string().nullish(),
            type: z.enum(AccountType).nullish(),
            initialBalance: z.number().nullish(),
            balance: z.number().nullish(),
        }, "Account is required").refine((val) => val.id !== null, {
            message: "Account is required",
        }),
        category: z.object({
            id: z.string().nullable(),
            title: z.string().nullable(),
        }, "Category is required").refine((val) => val.id !== null, {
            message: "Category is required",
        }),
        date: z.date({
            error: "Date of birth is required",
        }),
        note: z.string().optional(),


    })


export type CreateTransactionFormValues = z.infer<typeof createTransactionSchema>;


function AddExpense({navigation}:Props){
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

    const {
        // expenses,
        // addNewExpense,
        accounts} = useExpenseStore();

    const {mutate:PostExpense,isPending}= useAddTransaction(navigation)

    const {data,isLoading,isError} = useCategories()

    const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
    const [selectedAccount,setSelectedAccount] = useState<Account|null>(null)
    const [amount,setAmount] = useState("")
    const [title,setTitle] = useState("")
    const [note,setNote] = useState("")
    const [date, setDate] = useState(new Date());
    
    const {
            control,
            handleSubmit,
            formState: { errors, isSubmitting, isValid },
        } = useForm<CreateTransactionFormValues>({
            resolver: zodResolver(createTransactionSchema),
            defaultValues: {
                title: "",
                amount: "",
                account: {
                    id: null,
                    name: null,
                    type: null,
                    initialBalance: null,
                    balance: null,
                },
                category: {
                    id: null,
                    title: null,
                },
                date: new Date(),
                note: "",
            },
            mode: "onSubmit", // Validate on change
        });
   
    return (
        <Screen title="Add Expenses" onBack={()=>{navigation.goBack()}} onNotificationPress={()=>{navigation.navigate('Notifications')}}>
            <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: WINDOW_HEIGHT * 0.1 + 20,flexGrow:1 }}>
                    {isLoading ? <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
                        <ActivityIndicator size={20} color={Colors.MainGreen}/>
                    </View> :
                    <View style={{ flex:1,gap: 20,width: WINDOW_WIDTH - 40,alignSelf:'center' }}>
                        
                        {/* <FormField  fieldType="Date" value={date} setValue={setDate} title="Date"/>

                        
                        <FormField dropdownPlaceholder="Select Account"  fieldType="Dropdown" value={selectedAccount} setValue={setSelectedAccount} title="Account"  dropdownData={accounts!}/>

                     
                        <FormField  fieldType="Dropdown" value={selectedCategory} setValue={setSelectedCategory} title="Categories" dropdownData={data} dropdownValueKey="title"/>


                      
                        <FormField  fieldType="NumberInput" value={amount} setValue={setAmount} title="Amount"/>


                       
                        <FormField  fieldType="TextInput" value={title} setValue={setTitle} title="Expense Title"/>


                      
                        <FormField  fieldType="TextArea" value={note} setValue={setNote} title="Note" containerStyle={{flex:1}}/> */}

                        <Controller
                                control={control}
                                name="date"

                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField
                                        fieldType="Date"
                                        value={value}
                                        onChange={onChange}
                                        title="Date"
                                        error={error?.message}
                                    />
                                )}
                            />
                            {/* <FormField  fieldType="Date" value={date} setValue={setDate} title="Date"/> */}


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

                            {/* <FormField dropdownPlaceholder="Select Account"  fieldType="Dropdown" value={selectedAccount} setValue={setSelectedAccount} title="Account"  dropdownData={accounts!}/> */}




                            <Controller
                                control={control}
                                name="category"

                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField
                                        fieldType="Dropdown"
                                        value={value}
                                        onChange={onChange}
                                        title="Category"
                                        dropdownData={data}
                                        error={error?.message}
                                        dropdownPlaceholder="Select Category"
                                        dropdownValueKey="title"
                                    />
                                )}
                            />

                            {/* <FormField  fieldType="Dropdown" value={selectedCategory} setValue={setSelectedCategory} title="Categories" dropdownData={data} dropdownValueKey="title"/> */}



                            <Controller
                                control={control}
                                name="amount"

                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField
                                        fieldType="NumberInput"
                                        value={value}
                                        onChange={onChange}
                                        title="Amount"
                                        error={error?.message}
                                    />
                                )}
                            />

                            {/* <FormField  fieldType="NumberInput" value={amount} setValue={setAmount} title="Amount"/> */}



                            <Controller
                                control={control}
                                name="title"

                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField
                                        fieldType="TextInput"
                                        value={value}
                                        onChange={onChange}
                                        title="Expense Title"
                                        error={error?.message}
                                    />
                                )}
                            />
                            {/* <FormField  fieldType="TextInput" value={title} setValue={setTitle} title="Expense Title"/> */}



                            <Controller
                                control={control}
                                name="note"

                                render={({ field: { onChange, value }, fieldState: { error } }) => (
                                    <FormField
                                        fieldType="TextArea"
                                        value={value}
                                        onChange={onChange}
                                        title="Note"
                                        error={error?.message}
                                        containerStyle={{ flex: 1 }}
                                    />
                                )}
                            />
                            {/* <FormField  fieldType="TextArea" value={note} setValue={setNote} title="Note" containerStyle={{flex:1}}/> */}


                         <TouchableOpacity 
                         onPress={handleSubmit(
                                    (data) => {
                                        console.log("VALID FORM", data);

                                        PostExpense({
                                            accountId: data.account.id,
                                            title: data.title,
                                            categoryId: data.category.id,
                                            amount: Number(data.amount),
                                            type: TransactionType.EXPENSE,
                                            note: data.note,
                                            transactionTime: data.date.toISOString(),
                                        });
                                    },
                                    (errors) => {
                                        console.log("FORM ERRORS", errors);
                                    }
                                )}
                          disabled={isSubmitting}
                         style={{ height: 36, width: 169, borderRadius: 20, backgroundColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginTop: 20 }}>
                             {isPending || isSubmitting ? <ActivityIndicator size={10} color={Colors.DarkGreen} /> : <Text style={{ ...GlobalStyles.textMedium15,color: theme=='light' ? Colors.Text : Colors.MainGreen }}>Save</Text>}
                        </TouchableOpacity>



                    </View>
                    }
                </ScrollView>
            </View>
        </Screen>
    )
}

export default AddExpense