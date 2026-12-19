import { Text, View } from "react-native"
import { useColors } from "../../../utilities/Colors";
import { WINDOW_WIDTH } from "../../../utilities/Constants"
import ProgressView from "../../../components/ProgressView"
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import CarSvg from "../../../assets/svg/CarSvg"
import MoneySvg from "../../../assets/svg/MoneySvg"
import FoodSvg from "../../../assets/svg/FoodSvg"
import { useExpenseStore } from "../../../context/useTransactionStore"
import { useMemo } from "react"
import { getCategoryTotals, getIncomeLastWeek, getSpecificCategoryTotalsInPeriod } from "../../../utilities/TransactionHelpers"
import { useThemeStore } from "../../../context/useThemeStore";
import { formatMoney } from "../../../utilities/QueryHelpers";

type Props = {
  // Undefined when the summary isn't loaded (e.g. offline first visit): shown as "--".
  lastWeekRevenue?: number
}
function HomeCard({lastWeekRevenue}:Props){
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

    
  
   

    const TotalFoodLastMonth = 200
    
    
    return (
         <View style={{flexDirection:'row',
         backgroundColor: Colors.LightMainGreen,
         width:WINDOW_WIDTH-40,alignSelf:'center',borderRadius:30}}>
             
              <ProgressView
              customStyle={{backgroundColor:'transparent',flex:1}}
              innerCircleSize={65}
              innerCircleColor={'transparent'}
              percentage={50}
              targetName="Savings On Goals"
              targetTextStyle={{ ...GlobalStyles.textMedium13, color: Colors.DarkGreen,  }}
              component={
                <CarSvg />
              }
              />

              <View style={{width:3,backgroundColor:Colors.IconHoneyDew,marginVertical:15}}/>
              <View style={{flex:3,marginVertical:15,justifyContent:'space-around',marginHorizontal:20}}>

                <View style={{flexDirection:'row',alignItems:'center'}}>
                    <View style={{width:40,alignItems:'center'}}>
                         <MoneySvg />
                    </View>
                   
                    <View style={{justifyContent:'center'}}>
                      <Text style={{...GlobalStyles.textRegular12,color:Colors.DarkGreen,marginHorizontal:10}}>Revenue Last Week</Text>
                      <Text style={{...GlobalStyles.textSemiBold15,color:Colors.DarkGreen,marginHorizontal:10}}>{formatMoney(lastWeekRevenue)}</Text>
                    </View>
                </View>
                <View style={{width: '100%', backgroundColor: Colors.IconHoneyDew, height:3}}/>
                 <View style={{flexDirection:'row',alignItems:'center'}}>
                     <View style={{width:40,alignItems:'center'}}>
                         <FoodSvg />
                    </View>
                    <View style={{justifyContent:'center'}}>
                      <Text style={{...GlobalStyles.textRegular12,color:Colors.DarkGreen,marginHorizontal:10}}>Food Last Week</Text>
                      <Text style={{...GlobalStyles.textSemiBold15,marginHorizontal:10,color:Colors.OceanBlue}}>-${TotalFoodLastMonth}</Text>
                    </View>
                </View>



              </View>
          </View>
    )
}

export default HomeCard