import { ActivityIndicator, Button, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { useColors } from "../../../utilities/Colors";
import { CompositeScreenProps, useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BoardingParamList, MainTabParamList } from "../../../navigator/types";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import Screen from "../../../components/Screen";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import FormField from "../../../components/FormField";
import { useCallback, useState } from "react";
import EncryptedStorage from "react-native-encrypted-storage";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { useAccountSetup } from "../hooks/useAccountSetup";
import { AccountType } from "../../../types/Account";
import z from "zod";
import { useForm,Controller} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useThemeStore } from "../../../context/useThemeStore";


type Props = CompositeScreenProps<
  NativeStackScreenProps<BoardingParamList, "AccountScreen">,
  NativeStackScreenProps<MainTabParamList>
>;

export const createAccountSchema = z
    .object({
        accountName: z.string()
            .min(1, "Account Name is required"),
        accountType: z.object({
            id: z.number().nullable(),
            name: z.string().nullable(),
            value: z.string().nullable(),
        },"Account Type is required").refine((val) => val.id !== null, {
            message: "Account Type is required",
        }),
       
        balance: z.string()
            .min(1, "Balance is required")
            .refine((val) => !isNaN(Number(val)), {
                message: "Balance must be a number",
            })
            .refine((val) => Number(val) >= 0, {
                message: "Balance must be a positive number",
            })
            ,
        
    })
    

export type CreateAccountFormValues = z.infer<typeof createAccountSchema>;

function AccountSetupScreen({navigation}:Props){
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

     const {
            control,
            handleSubmit,
            formState: { errors, isSubmitting, isValid },
        } = useForm<CreateAccountFormValues>({
            resolver: zodResolver(createAccountSchema),
            defaultValues: {
                accountName: "",
                accountType: {
                    id: null,
                    name: null,
                    value: null,
                },
                balance: "",
            },
            mode: "onSubmit", // Validate on change
        });

    

    const {mutate:SetupAccount,error,isPending} = useAccountSetup(navigation)
    const [accounts,setAccounts] = useState([
        {
            id:1,
            name: "Cash",
            value: AccountType.CASH
        },
        {
            id:2,
            name: "Bank Account",
            value: AccountType.BANK_ACCOUNT
        }
    ])
    const [selectedAccount,setSelectedAccount] = useState<{id:number,name:string,value:string}|null>()
    
    const [accountName,setAccountName] = useState<string|null>(null)
    const [balance,setBalance] = useState<string|null>()


     
           
    
    return (
      <Screen hasBack={false} hasNotificationBtn={false} >
    
        <View style={{ height: 50,marginBottom:20,justifyContent:'center',alignItems:'center' }}>
            <Text style={{ ...GlobalStyles.textSemiBold20, fontSize: 30 }}>Account Setup</Text>
        </View>

        <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, alignItems: 'center' }}>
            
            <View style={{ flex:1,alignSelf:'center',alignItems:'center',paddingVertical:30}}>
                    <ScrollView contentContainerStyle={{width: WINDOW_WIDTH - 60,justifyContent:'center',alignItems:'center',flexGrow:1}}  showsVerticalScrollIndicator={false}>      
                        <View style={{gap: 15}}>

                                            <Controller
                                    control={control}
                                    name="accountType"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            
                                            value={value}
                                            onChange={onChange}
                                            title="Account Type"
                                            error={error?.message}
                                            dropdownPlaceholder="Select Account type" 
                                            containerStyle={{width: WINDOW_WIDTH - 60}} 
                                            fieldType="Dropdown" 
                                            dropdownData={accounts} 
                                            
                                        />
                                    )}
                                />
                            {/* <FormField dropdownPlaceholder="Select Account type" containerStyle={{width: WINDOW_WIDTH - 60}} fieldType="Dropdown" dropdownData={accounts} value={selectedAccount} setValue={setSelectedAccount}   title="Account Type"/> */}
                            
                            <Controller
                                    control={control}
                                    name="accountName"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            fieldType="TextInput"
                                            value={value}
                                            onChange={onChange}
                                            title="Account Name"
                                            error={error?.message}
                                        />
                                    )}
                                />

                                                 <Controller
                                    control={control}
                                    name="balance"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            fieldType="NumberInput"
                                            value={value}
                                            onChange={onChange}
                                            title="Balance"
                                            error={error?.message}
                                        />
                                    )}
                                />
                            {/* <FormField  fieldType="TextInput" value={accountName} setValue={setAccountName} title="Account Name"/> */}


                            {/* <FormField  fieldType="NumberInput" value={balance} setValue={setBalance} title="Balance"/> */}


                             <TouchableOpacity
                           onPress={handleSubmit((data) => {
                               SetupAccount({
                                name: data.accountName,
                                type: data.accountType.value,
                                balance: Number.parseFloat(data.balance),
                                initialBalance: Number.parseFloat(data.balance),
                               })
                           })}

                           disabled={isSubmitting}
                            style={{ height: 40, minWidth: 197, borderRadius: 20, backgroundColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center',paddingHorizontal:5 }}>
                                {isPending || isSubmitting ? <ActivityIndicator size={10} color={Colors.DarkGreen} /> :<Text style={{ ...GlobalStyles.textSemiBold20,color: theme == 'light' ? Colors.Text : Colors.MainGreen  }}>Finish Account</Text>}
                        </TouchableOpacity>
                    
                    <View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:5}}>
                        <Text style={{ ...GlobalStyles.textLight13,alignSelf:'center' }}>
                                Already have an account? 
                        </Text>
                        <TouchableOpacity onPress={()=>{
                            navigation.popToTop()
                        }}>
                                    <Text style={{ ...GlobalStyles.textLight13,color: Colors.LightMainGreen }}>Log In</Text>
                                </TouchableOpacity>
                        
                        </View>
                        
                        </View>
                    </ScrollView>  
            </View>
        </View>
      </Screen>
    )
}

export default AccountSetupScreen