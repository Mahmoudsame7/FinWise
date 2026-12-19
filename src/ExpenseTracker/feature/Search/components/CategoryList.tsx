import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated"
import CategoryIcon from "../../Categories/components/CategoryIcon"
import { FlatList, Text, TouchableOpacity } from "react-native"
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { CategoriesData } from "../../../data/CategoriesData"
import { WINDOW_WIDTH } from "../../../utilities/Constants"
import { useColors } from "../../../utilities/Colors";
import { useEffect } from "react"
import { useIsOnline } from "../../../hooks/useIsOnline";

type CategoryListProps = {
    dropdownContainerStyle?:object,
    dropdownValueKey?:string,
    setSelectedCategory: (item: any) => void;
    setShowList: (val: boolean) => void;
    showList: boolean,
    // Undefined while the options aren't loaded (e.g. categories offline on a first visit).
    data?: any []
}

const CategoryItemHeight = 25

function CategoryList({ setSelectedCategory, setShowList,showList,data = [],dropdownContainerStyle,dropdownValueKey }: CategoryListProps) {
    const Colors = useColors();
    const isOnline = useIsOnline();
    const GlobalStyles = useGlobalStyles();
    
  

    const categoryAnimatedHeight = useSharedValue(0);
    const categoryAnimatedBorderWidth = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => ({
        height: categoryAnimatedHeight.value,
        borderWidth:categoryAnimatedBorderWidth.value,
        
    }));

   

    useEffect(() => {
        categoryAnimatedHeight.value = withTiming(
            showList ? data.length < 5 ? 90 : 150 : 0,
            { duration: 300 }
        );
        categoryAnimatedBorderWidth.value = withTiming(
            showList ? 1 : 0,
            { duration: 300 }
        );
      
        
    }, [showList]);
    return (
       <Animated.View style={[{ width: WINDOW_WIDTH - 40, alignSelf: 'center', backgroundColor: Colors.LightGreen, borderRadius: 15,  borderColor: Colors.MainGreen,  marginTop: 10 }, animatedStyle, dropdownContainerStyle]}>
                                    <FlatList
                                        style={{marginHorizontal:10,marginVertical:10}}
                                        data={data}
                                        ListEmptyComponent={
                                            <Text style={{ ...GlobalStyles.textRegular12, color: Colors.DarkGreenText, textAlign: 'center', marginTop: 20 }}>
                                                {isOnline ? "Nothing to choose from yet." : "Not available offline yet. It will load when you're back online."}
                                            </Text>
                                        }
                                        renderItem={({ item, index }) => {
                                            return (
                                                <TouchableOpacity
                                                    onPress={() => {
                                                        console.log(item)
                                                        setSelectedCategory(item)
                                                        setShowList(false)
                                                    }}
                                                    key={item.id} style={{ marginVertical: 5, flexDirection: 'row',height:CategoryItemHeight }}>
                                                    <CategoryIcon name={item[`${dropdownValueKey}`]} size={CategoryItemHeight} color={Colors.DarkGreenText} />
                                                <Text style={{ ...GlobalStyles.textMedium15, marginHorizontal: 5, color: Colors.DarkGreenText }}>{item[`${dropdownValueKey}`]}</Text>
                                                </TouchableOpacity>
                                            )
                                        }}
                                    />
                                </Animated.View>
    )
}

export default CategoryList