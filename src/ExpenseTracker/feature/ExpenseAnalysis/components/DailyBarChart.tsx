import { BarChart } from "react-native-gifted-charts";
import { WINDOW_WIDTH } from "../../../utilities/Constants";


type DailyBarChartProps = {
  data?: object[]
}
function DailyBarChart({data}:DailyBarChartProps) {
   
    
 
    return (
        <BarChart
                    data={data}
                    rulesType="dashed"
                    barWidth={5}
                    
                    yAxisLabelContainerStyle={{width:40}}                    
                    initialSpacing={(WINDOW_WIDTH-120)/9}
                    spacing={(WINDOW_WIDTH-120)/9}
                    endSpacing={20}
                    roundedTop
                    stepHeight={35}
                    xAxisType="solid"
                    yAxisThickness={0}
                    yAxisTextStyle={{color: 'gray'}}
                    noOfSections={4}
                    maxValue={500}
                    // yAxisLabelSuffix="k"
                    disableScroll={false}
                    isAnimated={true}
                    
                    
                    />
    )
}

export default DailyBarChart;