import { ActivityIndicator, FlatList, Text, View } from "react-native"
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants"
import { useColors } from "../../../utilities/Colors";
import MoneySvg from "../../../assets/svg/MoneySvg"
import TransactionsSvg from "../../../assets/svg/TransactionsSvg"
import EmptyState from "../../../components/EmptyState"
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { useCallback, useMemo, useState } from "react"
import TransactionCard from "../../../components/TransactionCard"
import { Transaction } from "../../Notifications/types/types"
import { useTransactionsByPeriod } from "../hooks/useTransactionsByPeriod"
import { isWaitingForNetwork } from "../../../utilities/QueryHelpers";
import OfflineEmptyState from "../../../components/OfflineEmptyState";

// How each tab reads in the empty-state message.
const PERIOD_LABELS: Record<string, string> = {
    daily: "today",
    weekly: "this week",
    monthly: "this month",
}

type TransactionsPerPeriodProps = {
  
    timespan: string
}
function TrancactionsPerPeriod({  timespan }: TransactionsPerPeriodProps) {
    const Colors = useColors();

     const {
  data,
  isLoading:transactionsLoading,
  fetchStatus,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isFetching,
  refetch

} = useTransactionsByPeriod(timespan.toLowerCase());

const [isRefreshing, setIsRefreshing] = useState(false);


const transactions =
  data?.pages.flatMap(page => page.data) ?? [];


  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);

    try {
        await refetch();
    } finally {
        setIsRefreshing(false);
    }
}, [refetch]);
    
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

    // Offline, and this period's transactions were never loaded on this device.
    if(isWaitingForNetwork({ data, fetchStatus })){
        return <OfflineEmptyState subject="This period's transactions" />
    }

    if(transactionsLoading){
        return (
        <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
            <ActivityIndicator size={100}  color={Colors.LightMainGreen}/> 
          </View>
        )
    }
    return (
        <FlatList
            style={{ marginTop: 10,marginBottom:WINDOW_HEIGHT * 0.1 + 10 }}
            data={
                transactions
            }
               refreshing={isRefreshing}
            onRefresh={handleRefresh}
            onEndReached={handleOnEndReached}
            onEndReachedThreshold={0.3}
            ListFooterComponent={ListFooter}
            ListEmptyComponent={
                <EmptyState
                    icon={<TransactionsSvg width={40} height={40} />}
                    title={`No transactions ${PERIOD_LABELS[timespan.toLowerCase()] ?? "this period"}`}
                    message="Transactions you add will show up here. Pull down to refresh."
                />
            }
            contentContainerStyle={{ flexGrow: 1 }} // lets the empty state fill and center
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
                <TransactionCard
                    transaction={item}
                    timespan={timespan}
                />
            )}
        />
    )
}
export default TrancactionsPerPeriod