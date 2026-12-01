import { useInfiniteQuery } from '@tanstack/react-query';
import { TransactionPeriod, TransactionType } from '../../../types/Account';
import { SearchTransactions } from '../../../networking/services/TransactionsService';

export const useSearchTransactions = (
  accountId?: string|null,
  type?: TransactionType|null,
  categoryId?:string|null,
  date?:string|null,
  searchTerm?:string|null
) => {
  return useInfiniteQuery({
    queryKey: ['search-transactions', accountId,type,categoryId,date,searchTerm],
    
    queryFn: ({ pageParam }) =>
      SearchTransactions({
        page: pageParam,
        limit: 5,
        type,
        accountId,
        categoryId,
        date,
        searchTerm
      }
      ),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      if (!lastPage.pagination.hasNextPage) {
        return undefined;
      }

      return lastPage.pagination.page + 1;
    },
    enabled: false,
    // staleTime: 60 * 60 * 1000
  });
};