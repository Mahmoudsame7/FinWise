import React, { PropsWithChildren } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useColors } from "../utilities/Colors";
import BackSvg from "../assets/svg/BackSvg";
import NotificationSvg from "../assets/svg/NotificationSvg";
import { useGlobalStyles } from "../utilities/GlobalStyles";
import PlusSvg from "../assets/svg/PlusSvg";
import { Add } from "iconsax-react-nativejs";
import { useExpenseStore } from "../context/useTransactionStore";
import PendingSyncButton from "./PendingSyncButton";
import OfflineBanner from "./OfflineBanner";


type ScreenProps = React.PropsWithChildren<{
  title?: string;
  isHome?: boolean;
  hasNotificationBtn?: boolean;
  hasBack?: boolean
  hasAdd?: boolean
  onBack?: () => void;
  onNotificationPress?: () => void;
  onAddPress?: () => void;
}>;

function Screen({ title, onBack, onNotificationPress, onAddPress,children, hasNotificationBtn = true, isHome = false,hasBack=true,hasAdd=false }: ScreenProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
  const safeAreaInsets = useSafeAreaInsets();
  const {user} = useExpenseStore()
  return (
    <View style={{ flex: 1, backgroundColor: Colors.MainGreen }}>
      <View
        style={{
          marginHorizontal: 20,
          justifyContent: "space-between",
          alignItems: "center",
          flexDirection: "row",
          marginTop: safeAreaInsets.top,
        }}
      >
        {
          isHome == false ?
            hasBack == true ? 
            <TouchableOpacity onPress={onBack}>
              <BackSvg />
            </TouchableOpacity>  : 
            <></>
            :
            <View>
              <Text style={{ ...GlobalStyles.textSemiBold20 }}>Hi, Welcome Back</Text>
              <Text style={{ ...GlobalStyles.textMedium13 }}>Good Morning , {user.firstName}</Text>
            </View>
        }

        <Text style={GlobalStyles.title}>{title}</Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {hasNotificationBtn && <PendingSyncButton />}
          <TouchableOpacity
            onPress={onNotificationPress}
            disabled={hasNotificationBtn == false}
            style={{

              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: hasNotificationBtn == true ? Colors.LightGreen : 'transparent',
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {hasNotificationBtn == true && <NotificationSvg />}
          </TouchableOpacity>
        </View>
      </View>

      <OfflineBanner />

      {children}

      {hasAdd && <TouchableOpacity 
      onPress={onAddPress}
      style={{zIndex:100,position:'absolute',bottom:safeAreaInsets.bottom+80,left:10,width:50,height:50,borderRadius:25,backgroundColor:Colors.LightMainGreen,justifyContent:'center',alignItems:'center'}}>
          <Add size={40} color={Colors.HoneyDew}/>
      </TouchableOpacity>
      }
    </View>
  );
}

export default Screen;