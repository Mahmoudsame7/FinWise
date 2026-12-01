import { Text, TouchableOpacity, View } from "react-native"
import ProfileSvg from "../../../assets/svg/ProfileSvg"
import { useColors } from "../../../utilities/Colors";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { ArrowRight, ArrowRight2 } from "iconsax-react-nativejs"

type ProfileTileProps = {
    title: string,
    iconComponent: React.ReactNode,
    onPress?: ()=>void
    hasArrow?:boolean,
    iconContainerStyle?:object,
    // Shown on the right instead of the arrow (e.g. a Switch).
    rightComponent?: React.ReactNode,
}
function ProfileTile({title,iconComponent,onPress,hasArrow=false,iconContainerStyle,rightComponent}:ProfileTileProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    return (
        <TouchableOpacity onPress={onPress} style={{ flexDirection: 'row',justifyContent:'space-between', alignItems: 'center', marginVertical: 15 }}>
            <View style={{flexDirection:'row',alignItems:'center'}}>
                <View style={[{ width: 55, height: 55, borderRadius: 20, backgroundColor: Colors.LightBlue, justifyContent: 'center', alignItems: 'center'},iconContainerStyle]}>
                    {iconComponent}
                </View>
                <Text style={{ ...GlobalStyles.textMedium15, marginHorizontal: 20 }}>{title}</Text>
            </View>
            {rightComponent ?? <ArrowRight2 size={20}  color={Colors.Text}/>}
        </TouchableOpacity>
    )
}

export default ProfileTile