import { Text, TouchableOpacity, View } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"
import { MainTabParamList } from "../navigator/types"
import MoneySvg from "../assets/svg/MoneySvg"
import { useColors } from "../utilities/Colors";
import { WINDOW_WIDTH } from "../utilities/Constants"
import { useGlobalStyles } from "../utilities/GlobalStyles";
import CategoryIcon from "../feature/Categories/components/CategoryIcon"
import { Transaction } from "../feature/Notifications/types/types"
import { TransactionType } from "../types/Account"

type TransactionProps = {
    containerStyle?: object,
    hasPeriod?:boolean,
    timespan?:string,
    isSearch?:boolean,
    transaction: Transaction
}
function TransactionCard({containerStyle,isSearch=false,hasPeriod=true,transaction,timespan}: TransactionProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
// ManageTransaction is on the root stack, so this works from any tab.
const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
const transactionDate = new Date(transaction.transactionTime!);

const formatted = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
}).format(transactionDate) ?? 'April 30';



const transactionTime = new Intl.DateTimeFormat("en-US",{
    timeStyle:'short',
}).format(transactionDate) 


    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('ManageTransaction', { transaction })}
            style={[{ width: WINDOW_WIDTH - 40, flexDirection: 'row', alignSelf: 'center', marginVertical: 12 }, containerStyle]}>
            <View style={{flexDirection:'row',flex:hasPeriod ? 2:1,justifyContent:'space-between',alignItems:'center'}}>
                <View style={{ width: 50, height: 50, borderRadius: 18, backgroundColor: Colors.LightBlue, alignItems: 'center', justifyContent: 'center' }}>
                    <CategoryIcon name={transaction.category.title} size={30} color={Colors.IconHoneyDew}/>
                </View>
                <View style={{ justifyContent: 'space-around', gap: 2,width: isSearch ? ((WINDOW_WIDTH - 70)*1/3) : ((WINDOW_WIDTH - 40)*1/3) }}>
                    <Text style={{ ...GlobalStyles.textMedium15,color: Colors.DarkGreen }}>{transaction.title}</Text>
                    <Text style={{ ...GlobalStyles.textSemiBold12, color: Colors.OceanBlue }}>{transactionTime} - {formatted}</Text>
                </View>
            </View>
            {hasPeriod == true &&
            
                <View style={{flex:1,justifyContent:'center',alignItems:'center',borderRightWidth:1,borderRightColor:Colors.MainGreen,borderLeftWidth:1,borderLeftColor:Colors.MainGreen}}>
                    <Text style={{ ...GlobalStyles.textMedium13, color: Colors.DarkGreen, alignSelf: 'center' }}>{timespan ?? 'Monthly'}</Text>
                </View>
            
            }
            <View style={{justifyContent:'center',alignItems:hasPeriod==true ? 'center':'flex-end',flex:1}}>
                <Text style={{ ...GlobalStyles.textMedium15, color: transaction.type == TransactionType.INCOME ? Colors.DarkGreen : Colors.OceanBlue }}>{transaction.type == TransactionType.INCOME ? `$${transaction.amount}` : `-$${transaction.amount}` }</Text>
            </View>
        </TouchableOpacity>
    )
}

export default TransactionCard