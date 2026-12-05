import LottieView from "lottie-react-native"
import { Text, View } from "react-native"
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { useColors } from "../../../utilities/Colors";
import { useExpenseStore } from "../../../context/useTransactionStore"

function SplashScreen(){
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

    const {initializeApp} = useExpenseStore()

    return (
    <View style={{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:Colors.LightMainGreen}}>
        <LottieView
            source={require("../../../assets/images/FinWiseAnimatedLogo.json")}
            autoPlay
            style={{width: 200, height: 200}}
            loop={false}
            onAnimationFinish={() => {
                initializeApp()
            }}
        />
        <Text style={{...GlobalStyles.textSemiBold20,fontSize:60,color:Colors.IconHoneyDew}}>FinWise</Text>
        
      </View>
    )
}

export default SplashScreen