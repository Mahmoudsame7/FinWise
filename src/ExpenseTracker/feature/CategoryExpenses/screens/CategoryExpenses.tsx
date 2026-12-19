import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native"
import Screen from "../../../components/Screen"
import IncomeSvg from "../../../assets/svg/IncomeSvg"
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import ExpensesSvg from "../../../assets/svg/ExpensesSvg"
import { useColors } from "../../../utilities/Colors";
import CheckSvg from "../../../assets/svg/CheckSvg"
import { CategoriesParamList, MainTabParamList } from "../../../navigator/types"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { CompositeScreenProps } from '@react-navigation/native';
import { WINDOW_HEIGHT } from "../../../utilities/Constants"
import TransactionsSectionList from "../../Transactions/components/TransactionsSectionList"
import { useMemo } from "react"
import { getTotalIncome, getTotalTransactions, groupTransactionsByMonth } from "../../../utilities/TransactionHelpers"
import { useExpenseStore } from "../../../context/useTransactionStore"
import { useSummary } from "../../../hooks/useSummary"
import { useThemeStore } from "../../../context/useThemeStore";
import EmptyState from "../../../components/EmptyState";
import { formatMoney } from "../../../utilities/QueryHelpers";

type Props = CompositeScreenProps<
  NativeStackScreenProps<CategoriesParamList, "CategoryExpenses">,
  NativeStackScreenProps<MainTabParamList>
>;

function CategoryExpenses({navigation,route}:Props){
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    const ScreenTitle = route.params.title
    const CategoryId = route.params.id


       const {data:summary,isLoading:summaryLoading,isError:summaryError} = useSummary()

    return(
    <Screen title={ScreenTitle} onBack={() => navigation.goBack()} onNotificationPress={() => navigation.navigate('Notifications')}>

       <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 40, marginTop: 30 }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <IncomeSvg color={Colors.Text} />
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Balance</Text>
          </View>
          {summaryLoading ? <ActivityIndicator size={30} color={Colors.LightMainGreen}/> : <Text style={{ ...GlobalStyles.textBold24, color: 'white' }}>{formatMoney(summary?.totalBalance)}</Text> }
        </View>
        <View style={{ width: 2, backgroundColor: Colors.LightGreen }} />
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <ExpensesSvg color={Colors.Text} />
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Expense</Text>
          </View>
          {summaryLoading ? <ActivityIndicator size={30} color={Colors.LightMainGreen}/> : <Text style={{ ...GlobalStyles.textBold24, color: Colors.OceanBlue }}>{formatMoney(summary?.totalExpense, "-")}</Text>}
        </View>
      </View>
      <View style={{ marginHorizontal: 40, height: 27, backgroundColor: 'black', borderRadius: 14, justifyContent: 'center', marginTop: 10 }}>
        <Text style={{ ...GlobalStyles.textRegular12, marginHorizontal: 20,color:Colors.IconHoneyDew }}>30%</Text>
        <View style={{ position: 'absolute', height: 27, right: 0, bottom: 0, backgroundColor: Colors.HoneyDew, width: '70%', borderRadius: 14, justifyContent: 'center', alignItems: 'flex-end' }}>
          <Text style={{ ...GlobalStyles.textMedium13,  marginHorizontal: 20 }}>$20,000.00</Text>
        </View>
      </View>
      <View style={{ marginTop: 10, gap: 5, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginHorizontal: 40 }}>
        <CheckSvg  color={Colors.Text}/>
        <Text style={{ ...GlobalStyles.textRegular15 }}>30% Of Your Expenses, Looks Good</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20 }}>
            {/* <ScrollView contentContainerStyle={{ paddingBottom: WINDOW_HEIGHT * 0.1 + 20 }}> */}
                          <View style={{flex:3}}> 
                            <TransactionsSectionList
                                  categoryId={CategoryId}
                                 
                                  hasPeriod={false}
                                  emptyState={
                                    <EmptyState
                                      icon={<ExpensesSvg width={40} height={40} color={Colors.LightMainGreen} />}
                                      title={`No expenses in ${ScreenTitle} yet`}
                                      message="Tap Add Expense to record your first one. Pull down to refresh."
                                    />
                                  }
                              />
                            </View> 
                          
                        <View style={{flex:1}}> 
                        <TouchableOpacity
                        onPress={()=>{
                          navigation.navigate('AddExpense')
                        }}
                        style={{ height: 36, minWidth: 169, borderRadius: 20, backgroundColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginTop: 10,paddingHorizontal:5 }}>
                            <Text style={{ ...GlobalStyles.textMedium15,color: theme=='light' ? Colors.Text : Colors.MainGreen }}>Add Expense</Text>
                        </TouchableOpacity>
                        </View>
            {/* </ScrollView> */}
            
      </View>
      </Screen>
    )
}
export default CategoryExpenses