import { useInfiniteQuery } from '@tanstack/react-query';
import { TransactionPeriod, TransactionType } from '../../../types/Account';
import { GetTransactionsByPeriod } from '../../../networking/services/TransactionsService';

export const useTransactionsByPeriod = (
   
  period?: string,
  accountId?: string,
  type?: TransactionType|null,
  categoryId?:string|null
) => {
  return useInfiniteQuery({
    queryKey: ['transactions', period,accountId,type,categoryId],
    
    queryFn: ({ pageParam }) =>
      GetTransactionsByPeriod(
        pageParam,
        5,
        period,
        type,
        accountId,
        categoryId
      ),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      if (!lastPage.pagination.hasNextPage) {
        return undefined;
      }

      return lastPage.pagination.page + 1;
    },

    staleTime: 60 * 60 * 1000
  });
};