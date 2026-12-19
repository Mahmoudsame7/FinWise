import { NativeStackScreenProps } from "@react-navigation/native-stack"
import Screen from "../../../components/Screen"
import { AnalysisParamList, MainTabParamList } from "../../../navigator/types"
import { CompositeScreenProps } from '@react-navigation/native';
import { ActivityIndicator, FlatList, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import { useColors } from "../../../utilities/Colors";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { useCallback, useEffect, useMemo, useState } from "react";
import CalendarSvg from "../../../assets/svg/CalendarSvg";
import { CategoriesData } from "../../../data/CategoriesData";
import CategoryIcon from "../../Categories/components/CategoryIcon";
import { Add, ArrowDown, ArrowDown2 } from "iconsax-react-nativejs";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import CategoryList from "../components/CategoryList";
import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import FoodSvg from "../../../assets/svg/FoodSvg";
import Transaction from "../../../components/TransactionCard";
import TransactionCard from "../../../components/TransactionCard";
import CategoriesDropdown from "../../../components/CategoriesDropdown";
import FormField from "../../../components/FormField";
import { searchTransaction } from "../../../utilities/TransactionHelpers";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { useCategories } from "../../../hooks/useCategories";
import { useSearchTransactions } from "../hooks/useSearchTransactions";
import { TransactionType } from "../../../types/Account";
import { QueryClient } from "@tanstack/react-query";
import EmptyState from "../../../components/EmptyState";
import SearchSvg from "../../../assets/svg/SearchSvg";
import { useThemeStore } from "../../../context/useThemeStore";
import { isWaitingForNetwork } from "../../../utilities/QueryHelpers";
import OfflineEmptyState from "../../../components/OfflineEmptyState";


type Props = CompositeScreenProps<
    NativeStackScreenProps<AnalysisParamList, 'Search'>,
    NativeStackScreenProps<MainTabParamList>
>;
function SearchScreen({ navigation }: Props) {
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

    const queryClient = new QueryClient()
   
    const [date, setDate] = useState(new Date());
    const [show, setShow] = useState(false);
    const [reportChoice, setReportChoice] = useState<TransactionType | null>(null)
    const [searchTerm,setSearchTerm] = useState<string | undefined>(undefined)
    // Becomes true the first time the user presses Search; picks which empty state to show.
    const [hasSearched, setHasSearched] = useState(false)

    const onChange = (
        event: DateTimePickerEvent,
        selectedDate?: Date
    ) => {
        setShow(Platform.OS === "ios");

        if (event.type === "dismissed") {
            return;
        }

        if (selectedDate) {
            setDate(selectedDate);

            setShow(false)
        }
    };
    const [showList, setShowList] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
    // const [data,setData] = useState<any []>([])
    const caretRotation = useSharedValue(0)

    const animatedCaret = useAnimatedStyle(() => ({
        transform: [{ rotateX: `${caretRotation.value}deg` }],
    }));

    const{data:categories,isLoading:categoriesLoading,isError:categoriesError} = useCategories()
    const {
  data,
  refetch,
  isFetching,
  isLoading,
  fetchStatus,
  hasNextPage,
  fetchNextPage,
  isFetchingNextPage,
} = useSearchTransactions(
  null,
  reportChoice,
  selectedCategory?.id,
  date.toISOString().split('T')[0],
  searchTerm
);
    
    useEffect(() => {
        caretRotation.value = withTiming(
            showList == true ? 180 : 0, { duration: 300 }
        )
    }, [showList])


    const [isRefreshing, setIsRefreshing] = useState(false);





  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);

    try {
        await queryClient.resetQueries({
            queryKey: [
                'search-transactions',
                null,
                reportChoice,
                selectedCategory?.id,
                date.toISOString().split('T')[0],
                searchTerm,
            ],
        });
        refetch()
    } finally {
        setIsRefreshing(false);
    }
}, [
    queryClient,
    reportChoice,
    selectedCategory?.id,
    date,
    searchTerm,
    refetch
]);
    
   const handleOnEndReached = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage]);

  const ListFooter = useMemo(() => {
        if (!isFetchingNextPage) return null;
        return (
            <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator size="large" color={Colors.LightMainGreen} />
            </View>
        );
    }, [isFetchingNextPage]);

    const handleSearch = () => {
        setHasSearched(true);
        refetch();
    };

    return (
        <Screen title="Search" onBack={() => { navigation.goBack() }} onNotificationPress={() => { navigation.navigate('Notifications') }}>
            <TextInput
                onChangeText={(val)=>setSearchTerm(val)}
                style={{ ...GlobalStyles.textLight13, color: Colors.DarkGreenText, width: WINDOW_WIDTH - 30, alignSelf: 'center', backgroundColor: Colors.LightGreen, borderRadius: 30, height: 34, marginTop: 20, paddingHorizontal: 10 }}
                placeholder="Search..."
                placeholderTextColor={Colors.DarkGreenText}
            />

            <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20 }}>
                {/* <ScrollView contentContainerStyle={{ flexGrow:1,paddingBottom: WINDOW_HEIGHT * 0.1 + 20 }}> */}
                    {categoriesLoading ? 
                    <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
                    <ActivityIndicator size={20} color={Colors.LightMainGreen}/>
                    </View>:
                    <View style={{ flex:1,marginBottom:WINDOW_HEIGHT * 0.1 + 10,gap: 20,width: WINDOW_WIDTH - 40,alignSelf:'center' }}>
                        
                        <FormField dropdownData={categories} dropdownValueKey="title"  fieldType="Dropdown" value={selectedCategory} onChange={setSelectedCategory} title="Categories"/>


                        <FormField  
                        fieldType="Date" 
                        value={date} 
                        onChange={setDate} 
                        title="Date"/>


                        <View style={{ gap: 10 }}>
                            <Text style={{ ...GlobalStyles.textMedium15 }}>Report</Text>
                            <View style={{ flexDirection: 'row', gap: 25 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center' }}>
                                        <TouchableOpacity onPress={() => {
                                            if (reportChoice == 'income') {
                                                setReportChoice(null)
                                            } else {
                                                setReportChoice(TransactionType.INCOME)
                                            }
                                        }} style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: Colors.LightMainGreen, backgroundColor: reportChoice == 'income' ? Colors.LightMainGreen : 'transparent' }} />
                                    </View>
                                    <Text style={{ ...GlobalStyles.textRegular15 }}>Income</Text>
                                </View>

                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center' }}>
                                        <TouchableOpacity
                                            onPress={() => {
                                                if (reportChoice == 'expense') {
                                                    setReportChoice(null)
                                                } else {
                                                    setReportChoice(TransactionType.EXPENSE)
                                                }
                                            }}
                                            style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: Colors.LightMainGreen, backgroundColor: reportChoice == 'expense' ? Colors.LightMainGreen : 'transparent' }} />
                                    </View>
                                    <Text style={{ ...GlobalStyles.textRegular15 }}>Expense</Text>
                                </View>

                            </View>
                        </View>


                        <TouchableOpacity onPress={handleSearch} style={{ height: 36, minWidth: 169, borderRadius: 20, backgroundColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginTop: 20,paddingHorizontal:5 }}>
                            <Text style={{ ...GlobalStyles.textMedium15, color: theme == 'light' ? Colors.Text : Colors.MainGreen }}>Search</Text>
                        </TouchableOpacity>


                        {isLoading ? 
                        <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
                            <ActivityIndicator size={30} color={Colors.LightMainGreen}/>
                        </View>
                        :
                            <FlatList
                                
                                refreshing={isRefreshing}
                                onRefresh={handleRefresh}
                                onEndReached={handleOnEndReached}
                                onEndReachedThreshold={0.3}
                                ListFooterComponent={ListFooter}
                                ListEmptyComponent={
                                    isWaitingForNetwork({ data, fetchStatus }) ? (
                                        // Searched while offline: runs once the connection is back.
                                        <OfflineEmptyState subject="This search" />
                                    ) : hasSearched ? (
                                        // Searched, but nothing matched.
                                        <EmptyState
                                            icon={<SearchSvg width={36} height={36} />}
                                            title="No matching transactions"
                                            message="Try a different category, date, report type or search term."
                                        />
                                    ) : (
                                        // Before the first search: invite the user to search.
                                        <EmptyState
                                            icon={<SearchSvg width={36} height={36} />}
                                            title="Find any transaction"
                                            message="Pick a category, date or report type, then tap Search to see exactly where your money went."
                                        />
                                    )
                                }
                                contentContainerStyle={{ flexGrow: 1 }} // lets the empty state fill and center
                                keyExtractor={(item) => item.id}
                                data={
                                    
                                data?.pages.flatMap(page => page.data) ?? []
                                }
                                renderItem={({ item, index }) => {
                                    return (
                                        <TransactionCard transaction={item} containerStyle={{backgroundColor:Colors.LightGreen,paddingVertical:15,paddingHorizontal:10,borderRadius:20}} hasPeriod={false} isSearch={true}/>
                                    )
                                }}

                            />

                        
                     
                        }
                    </View>
                    }
                {/* </ScrollView> */}

            </View>

        </Screen>
    )
}

export default SearchScreen