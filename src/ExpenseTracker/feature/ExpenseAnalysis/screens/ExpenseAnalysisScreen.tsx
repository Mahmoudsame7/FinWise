import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useColors } from "../../../utilities/Colors";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import IncomeSvg from "../../../assets/svg/IncomeSvg";
import CheckSvg from "../../../assets/svg/CheckSvg";
import { useMemo, useState } from "react";
import ExpensesSvg from "../../../assets/svg/ExpensesSvg";
import IncomeExpensePerPeriod from "../components/IncomeExpensePerPeriod";
import TimePeriodTab from "../components/TimePeriodTab";
import PeriodAnalysisChart from "../components/PeriodAnalysisChart";
import VictoryPeriodAnalysisChart from "../components/VictoryPeriodAnalysisChart";
import CategoryPieChart from "../components/CategoryPieChart";
import TargetSection from "../../../components/TargetSection";
import { AnalysisParamList, MainTabParamList } from "../../../navigator/types";
import { CompositeScreenProps, useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Screen from "../../../components/Screen";
import { generateDailyBarData, generateMonthlyBarData, generateWeeklyBarData, generateYearlyBarData, getTotalIncome, getTotalTransactions } from "../../../utilities/TransactionHelpers";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { useTransactionsSummary } from "../hooks/useTransactionsSummary";
import { useSummary } from "../../../hooks/useSummary";
import { formatMoney, isWaitingForNetwork } from "../../../utilities/QueryHelpers";
import OfflineEmptyState from "../../../components/OfflineEmptyState";
import EmptyState from "../../../components/EmptyState";


// Compare the charts: true = Victory Native XL (Skia), false = old react-native-gifted-charts.
// Once Victory is confirmed smoother, delete the gifted-charts path and this flag.
const USE_VICTORY_CHART = true;

type Props = CompositeScreenProps<
  NativeStackScreenProps<AnalysisParamList, "Analysis">,
  NativeStackScreenProps<MainTabParamList>
>;
function ExpenseAnalysisScreen({ navigation }: Props) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
  const [timespan, setTimespan] = useState('daily')

  const {data:summary,isError,isLoading,fetchStatus} = useTransactionsSummary(timespan)
  const {data:totalSummary , error, isLoading:totalSummaryLoading} = useSummary()
    let formattedSummary;

    if(!isLoading && summary){
     if(timespan == 'daily'){
     formattedSummary = summary.flatMap((item:any)=>[
      {
        
      value: Number(item.total_income),
      label: item.day,
      spacing: 3,
      labelWidth: 30,
      labelTextStyle: { ...GlobalStyles.textRegular12,
        color: "gray",
        width: (WINDOW_WIDTH - 120) / 9,
        marginHorizontal: -8,
        
      },
      frontColor: Colors.LightMainGreen,
    
      } ,

      {
      value: Number(item.total_expense),
      frontColor: Colors.OceanBlue,
      },
      ])
    }
    else if(timespan == 'weekly'){
      formattedSummary = summary.flatMap((item:any)=>[
      
        
      {
      value: Number((item.total_income/1000).toFixed(2)),
      label: item.week_name,
      spacing: 3,
      labelWidth: 30,
      labelTextStyle: { ...GlobalStyles.textRegular12,
        color:'gray',
        width:(WINDOW_WIDTH*0.7)/4, //100,
        marginHorizontal:-(WINDOW_WIDTH*0.7)/4/3, //100,
        
      },
      frontColor: Colors.LightMainGreen,
    },
    {
      value: Number((item.total_expense/1000).toFixed(2)),
      frontColor: Colors.OceanBlue,
    },
      ])
    }
    else if(timespan == 'monthly'){
      formattedSummary = summary.flatMap((item:any)=>[
      
        
      {
      value: Number((item.total_income/1000).toFixed(2)),
      label: item.month_name,
      spacing: 3,
      labelWidth: 30,
      labelTextStyle: { ...GlobalStyles.textRegular12,
        color: "gray",
        width: (WINDOW_WIDTH-120)/10,
        marginHorizontal: -6,
        
      },
      frontColor: Colors.LightMainGreen,
    },
    {
      value: Number((item.total_expense/1000).toFixed(2)),
      frontColor: Colors.OceanBlue,
    },
      ])
    }
    else if(timespan == 'yearly'){
       formattedSummary = summary.flatMap((item:any)=>[
      
        
     {
      value: Number((item.total_income/1000).toFixed(2)),
      label: item.year,
      spacing: 3,
      labelWidth: 40,
      labelTextStyle: { ...GlobalStyles.textRegular12,
        color: "gray",
        // width: (WINDOW_WIDTH - 120) / Math.max(years.length, 1),
        // marginHorizontal: -6,
        width:(WINDOW_WIDTH-120)/6,
        marginHorizontal: -10,
        
      },
      frontColor: Colors.LightMainGreen,
    },
    {
      value: Number((item.total_expense/1000).toFixed(2)),
      frontColor: Colors.OceanBlue,
    },
      ])
    }
  }

 

  return (
    <Screen title="Analysis" onBack={() => navigation.goBack()} onNotificationPress={() => { navigation.navigate('Notifications') }}>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 40, marginTop: 30 }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <IncomeSvg color={Colors.Text}/>
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Balance</Text>
          </View>
          {totalSummaryLoading ? <ActivityIndicator color={Colors.IconHoneyDew} size={20}/> : <Text style={{ ...GlobalStyles.textBold24, color: 'white' }}>{formatMoney(totalSummary?.totalBalance)}</Text>}
        </View>
        <View style={{ width: 2, backgroundColor: Colors.LightGreen }} />
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <ExpensesSvg color={Colors.Text}/>
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Expense</Text>
          </View>
          {totalSummaryLoading ? <ActivityIndicator color={Colors.IconHoneyDew} size={20}/> : <Text style={{ ...GlobalStyles.textBold24, color: Colors.OceanBlue }}>{formatMoney(totalSummary?.totalExpense, "-")}</Text>}
        </View>
      </View>
      <View style={{ marginHorizontal: 40, height: 27, backgroundColor: 'black', borderRadius: 14, justifyContent: 'center', marginTop: 10 }}>
        <Text style={{ ...GlobalStyles.textRegular12,  marginHorizontal: 20,color:Colors.IconHoneyDew }}>30%</Text>
        <View style={{ position: 'absolute', height: 27, right: 0, bottom: 0, backgroundColor: Colors.HoneyDew, width: '70%', borderRadius: 14, justifyContent: 'center', alignItems: 'flex-end' }}>
          <Text style={{ ...GlobalStyles.textMedium13,  marginHorizontal: 20 }}>$20,000.00</Text>
        </View>
      </View>
      <View style={{ marginTop: 10, gap: 5, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginHorizontal: 40 }}>
        <CheckSvg color={Colors.Text}/>
        <Text style={{ ...GlobalStyles.textRegular15 }}>30% Of Your Expenses, Looks Good</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20 }}>
        <ScrollView contentContainerStyle={{ flexGrow:1,paddingBottom: WINDOW_HEIGHT * 0.1 + 20 }}>
          <TimePeriodTab periods={['daily', 'weekly', 'monthly', 'yearly']} timespan={timespan} setTimespan={setTimespan}  />

          {isLoading ? 
          <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
            <ActivityIndicator size={100}  color={Colors.LightMainGreen}/> 
          </View>
          : !summary ?
            // Not loaded: offline with nothing saved, or the request failed.
            (isWaitingForNetwork({ data: summary, fetchStatus }) ?
              <OfflineEmptyState subject="This analysis" />
              :
              <EmptyState
                icon={<ExpensesSvg width={40} height={40} color={Colors.DarkGreen} />}
                title="Couldn't load the analysis"
                message="Something went wrong. Switch periods or come back later to try again."
              />)
          :
          <View>
            {USE_VICTORY_CHART ?
              <VictoryPeriodAnalysisChart
                summary={summary}
                timespan={timespan}
                onSearchPress={()=>{navigation.navigate('Search')}}
                onBarPress={(item)=>{console.log('Bar pressed', item)}}/>
            :
            <PeriodAnalysisChart 
            data={formattedSummary} 
            timespan={timespan} 
            onSearchPress={()=>{navigation.navigate('Search')}}/>
            }
            

          
            <IncomeExpensePerPeriod income={summary[0]?.period_total_income ?? 0} expense={summary[0]?.period_total_expense ?? 0}/>

            <CategoryPieChart timespan={timespan}/>
          </View>
          }
          {/* target section */}
          {/* <TargetSection /> */}


        </ScrollView>

      </View>



    </Screen>
  )
}
export default ExpenseAnalysisScreen;