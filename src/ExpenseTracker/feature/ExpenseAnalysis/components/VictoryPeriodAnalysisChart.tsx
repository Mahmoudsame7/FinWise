import { Text, TouchableOpacity, View } from "react-native"
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants"
import { useColors } from "../../../utilities/Colors";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import SearchSvg from "../../../assets/svg/SearchSvg"
import CalendarSvg from "../../../assets/svg/CalendarSvg"
import IncomeExpenseBarChart from "./IncomeExpenseBarChart"

// Same card as PeriodAnalysisChart, but the chart is drawn with Victory Native XL (Skia)
// instead of react-native-gifted-charts. Takes the raw API summary, not pre-formatted bar data.
type VictoryPeriodAnalysisChartProps = {
    timespan: string,
    onSearchPress?: () => void;
    summary?: any[]
    // Called with the pressed bar group's raw summary item.
    onBarPress?: (item: any, index: number) => void;
}
function VictoryPeriodAnalysisChart({timespan,onSearchPress,summary,onBarPress}:VictoryPeriodAnalysisChartProps){
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();


  
return (
    <View
            style={{
              width: WINDOW_WIDTH - 40,
              alignSelf: 'center',
              backgroundColor: Colors.LightGreen,
              minHeight: WINDOW_HEIGHT * 0.25,
              borderRadius: 50,
              marginTop: 30,
              overflow: 'hidden',
              paddingVertical: 10,
              paddingHorizontal: 15
            }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', margin: 10, alignItems: 'center' }}>
              <Text style={{ ...GlobalStyles.textMedium15,color:Colors.DarkGreenText }}>Income & Expenses</Text>
              <View style={{ flexDirection: 'row', gap: 5 }}>
                <TouchableOpacity onPress={onSearchPress} style={{ backgroundColor: Colors.LightMainGreen, width: 25, height: 25, borderRadius: 10, justifyContent: 'center', alignItems: 'center' }}>
                  <SearchSvg />
                </TouchableOpacity>
                <TouchableOpacity style={{ backgroundColor: Colors.LightMainGreen, width: 25, height: 25, borderRadius: 10, justifyContent: 'center', alignItems: 'center' }}>
                  <CalendarSvg />
                </TouchableOpacity>
              </View>
            </View>
            <View style={{ width: WINDOW_WIDTH - 90, alignSelf: 'center' }}>
              <IncomeExpenseBarChart summary={summary} onBarPress={onBarPress} />
            </View>

          </View>
)
}

export default VictoryPeriodAnalysisChart