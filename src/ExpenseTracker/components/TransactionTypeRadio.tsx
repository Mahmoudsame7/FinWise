import { Text, TouchableOpacity, View } from "react-native"
import { useGlobalStyles } from "../utilities/GlobalStyles";
import { useColors } from "../utilities/Colors";
import { TransactionType } from "../types/Account"
import { useState } from "react"

type TransactionTypeProps = {
    transactionType: any;
    setTransactionType: (val:any)=>void;
}
function TransactionTypeRadio({transactionType,setTransactionType}:TransactionTypeProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    return (
        <View style={{ gap: 10 }}>
            <Text style={{ ...GlobalStyles.textMedium15 }}>Transaction Type</Text>
            <View style={{ flexDirection: 'row', gap: 25 }}>
                

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center' }}>
                        <TouchableOpacity
                            onPress={() => {
                                if (transactionType != TransactionType.EXPENSE) {

                                    setTransactionType(TransactionType.EXPENSE)
                                }
                            }}
                            style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: Colors.LightMainGreen, backgroundColor: transactionType == TransactionType.EXPENSE ? Colors.MainGreen : 'transparent' }} />
                    </View>
                    <Text style={{ ...GlobalStyles.textRegular15 }}>Expense</Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => {
                            if (transactionType != TransactionType.INCOME) {

                                setTransactionType(TransactionType.INCOME)
                            }
                        }} style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: Colors.LightMainGreen, backgroundColor: transactionType == TransactionType.INCOME ? Colors.MainGreen : 'transparent' }} />
                    </View>
                    <Text style={{ ...GlobalStyles.textRegular15 }}>Income</Text>
                </View>

            </View>
        </View>
    )
}


export default TransactionTypeRadio