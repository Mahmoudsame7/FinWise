import { BarChart } from "react-native-gifted-charts";
import { WINDOW_WIDTH } from "../../../utilities/Constants";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { useColors } from "../../../utilities/Colors";

type MonthlyBarChartProps = {
  data?: object[]
}
function MonthlyBarChart({data}:MonthlyBarChartProps) {
    
    return (
        <BarChart
                    data={data}
                    rulesType="dashed"
                    barWidth={5}
                    
                    yAxisLabelContainerStyle={{width:30}}                    
                    initialSpacing={(WINDOW_WIDTH-120)/10}
                    spacing={(WINDOW_WIDTH-120)/10}
                    endSpacing={20}
                    roundedTop
                    stepHeight={35}
                    xAxisType="solid"
                    yAxisThickness={0}
                    yAxisTextStyle={{color: 'gray'}}
                    noOfSections={4}
                    maxValue={15}
                    yAxisLabelSuffix="k"
                    disableScroll={false}
                    isAnimated={true}
                    
                    
                    />
    )
}

export default MonthlyBarChart;