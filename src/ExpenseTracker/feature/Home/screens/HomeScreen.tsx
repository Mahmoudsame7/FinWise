import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useColors } from "../../../utilities/Colors";
import { WINDOW_HEIGHT } from "../../../utilities/Constants";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import IncomeSvg from "../../../assets/svg/IncomeSvg";
import CheckSvg from "../../../assets/svg/CheckSvg";
import { useEffect, useMemo, useState } from "react";
import ExpensesSvg from "../../../assets/svg/ExpensesSvg";
import TimePeriodTab from "../../ExpenseAnalysis/components/TimePeriodTab";
import HomeCard from "../components/HomeCard";
import TrancactionsPerPeriod from "../components/TransactionsPerPeriod";
import { CompositeScreenProps, useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeParamList, MainTabParamList, RootTabParamList } from "../../../navigator/types";
import Screen from "../../../components/Screen";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { getCategoryTotals, getDailyTransactions, getIncomeLastWeek, getMonthlyTransactions, getTotalIncome, getTotalTransactions, getWeeklyTransactions } from "../../../utilities/TransactionHelpers";
import { Transaction } from "../../Notifications/types/types";
import LottieView from "lottie-react-native";
import {  useSummary } from "../../../hooks/useSummary";
import { useTransactionsByPeriod } from "../hooks/useTransactionsByPeriod";
import { formatMoney } from "../../../utilities/QueryHelpers";


type Props = CompositeScreenProps<
  NativeStackScreenProps<HomeParamList, "Home">,
  NativeStackScreenProps<MainTabParamList>
>;

function HomeScreen({ navigation }: Props) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();


  const [timespan, setTimespan] = useState('Daily')
  const {data:summary , error, isLoading} = useSummary()

  console.log('summary', summary)

  return (

    <Screen title="" isHome={true} onNotificationPress={
      () => { 
        navigation.navigate('Notifications') 
        // navigation.navigate('AccountsSheet') 
      }}
      hasAdd={true}
      onAddPress={()=>{navigation.navigate('AddTransaction')}}
      >

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 40, marginTop: 30 }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <IncomeSvg color={Colors.Text}/>
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Balance</Text>
          </View>
          {isLoading ? <ActivityIndicator color={Colors.IconHoneyDew} size={20}/> : <Text style={{ ...GlobalStyles.textBold24, color: 'white' }}>{formatMoney(summary?.totalBalance)}</Text>}
        </View>
        <View style={{ width: 2, backgroundColor: Colors.LightGreen }} />
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <ExpensesSvg color={Colors.Text} />
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Expense</Text>
          </View>
          {isLoading ? <ActivityIndicator color={Colors.IconHoneyDew} size={20}/> : <Text style={{ ...GlobalStyles.textBold24, color: Colors.OceanBlue }}>{formatMoney(summary?.totalExpense, "-")}</Text>}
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


          {isLoading ? <ActivityIndicator color={Colors.LightMainGreen} size={20}/> : <HomeCard lastWeekRevenue={summary?.lastWeekIncome}/> }

          <TimePeriodTab periods={['Daily', 'Weekly', 'Monthly']} timespan={timespan} setTimespan={setTimespan} containerStyle={{ marginTop: 20 }} />

          <TrancactionsPerPeriod timespan={timespan}/>

        {/* </ScrollView> */}

      </View>

      

    </Screen>
  )
}
export default HomeScreen;