import React, { ReactNode, useCallback, useMemo, useState } from 'react';
import {
  SectionList,
  Text,
  View,
  StyleSheet,
  ListRenderItemInfo,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useGlobalStyles } from '../../../utilities/GlobalStyles';
import { useColors } from '../../../utilities/Colors';
import CalendarSvg from '../../../assets/svg/CalendarSvg';
import TransactionCard from '../../../components/TransactionCard';
import { Transaction } from '../../Notifications/types/types';
import { Section } from '../types/types';
import { WINDOW_HEIGHT } from '../../../utilities/Constants';
import { useTransactionsByPeriod } from '../../Home/hooks/useTransactionsByPeriod';
import { TransactionType } from '../../../types/Account';
import { isWaitingForNetwork } from "../../../utilities/QueryHelpers";
import OfflineEmptyState from "../../../components/OfflineEmptyState";






type Props = {
  customContentContainerStyle?:object
  containerStyle?:object
  sections?: Section[];
  onItemPress?: (item: Transaction) => void;
  hasPeriod?: boolean
  type?:TransactionType|null
  categoryId?:string|null
  // Shown in place of the list when there are no transactions (e.g. an EmptyState).
  emptyState?: ReactNode
};

const TransactionSectionList = ({ sections,type,categoryId, onItemPress,hasPeriod=true,containerStyle,customContentContainerStyle,emptyState }: Props) => {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
  
  const {
  data,
  isLoading:transactionsLoading,
  fetchStatus,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isFetching,
  refetch

}= useTransactionsByPeriod(undefined,undefined,type,categoryId)
  
  const transactions = data?.pages.flatMap(page => page.data) ?? [];

  const transactionsSections = useMemo(() => {
  const groups = new Map<string, any>();

  for (const transaction of transactions) {
    const key = `${transaction.year}-${transaction.month}`;

    if (!groups.has(key)) {
      groups.set(key, {
        // Stable key per month. Without it SectionList keys sections by index, so when a new
        // page or filter changes the sections it reuses old header cells at stale positions.
        key,
        title: `${transaction.year} ${transaction.month}`,
        data: [],
      });
    }

    groups.get(key)!.data.push(transaction);
  }

  return Array.from(groups.values());
  }, [transactions]);

  console.log(transactionsSections)

  const [isRefreshing, setIsRefreshing] = useState(false);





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

  const renderItem = ({ item,index }: ListRenderItemInfo<Transaction>) => (
    <TransactionCard  transaction={item} containerStyle={{ marginVertical: 10 }} hasPeriod={hasPeriod}/>
  );

  const renderSectionHeader = ({ section }: { section: Section }) => {

   if(section.id === 0) {
    return (
        <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginVertical:10}}>
            <Text style={{...GlobalStyles.textMedium15}}>{section.title}</Text>
            <TouchableOpacity style={{width:24,height:24,borderRadius:12,backgroundColor:Colors.MainGreen,justifyContent:'center',alignItems:'center'}}>
                <CalendarSvg />
            </TouchableOpacity>
        </View>
    )
   }
   return (
        <Text style={{...GlobalStyles.textMedium15,marginVertical:10}}>{section.title}</Text>

   ) 
  
  };

  // Offline, and these transactions were never loaded on this device.
  if(isWaitingForNetwork({ data, fetchStatus })){
    return <OfflineEmptyState subject="Your transactions" />
  }

  if(transactionsLoading){
        return (
        <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
            <ActivityIndicator size={100}  color={Colors.LightMainGreen}/> 
          </View>
        )
    }

  return (
    <SectionList
      // Remount when the filter changes so the list starts again from the top.
      key={`${type ?? 'all'}-${categoryId ?? 'all'}`}
      // Month headers are plain text with no background; pinned (the iOS default) they float
      // over the cards, and the pinned positions go wrong as pages load.
      stickySectionHeadersEnabled={false}
      // flexGrow lets the empty state fill the space and center.
      contentContainerStyle={{...(emptyState ? { flexGrow: 1 } : {}), ...customContentContainerStyle}}
      style={[{ marginHorizontal: 20 },containerStyle]}
      sections={transactionsSections}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      showsVerticalScrollIndicator={false}
       refreshing={isRefreshing}
            onRefresh={handleRefresh}
            onEndReached={handleOnEndReached}
            onEndReachedThreshold={0.8}
            ListFooterComponent={ListFooter}
            ListEmptyComponent={emptyState ? <>{emptyState}</> : null}
    />
  );
};

export default React.memo(TransactionSectionList);

