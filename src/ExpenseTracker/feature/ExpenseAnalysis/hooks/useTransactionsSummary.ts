import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {  GetAllTransactionsSummary, GetMonthTransactionsSummary, GetWeekTransactionsSummary, GetYearTransactionsSummary } from "../../../networking/services/TransactionsService"

export const useTransactionsSummary = (
    period:string
) => {
    return useQuery({
        queryKey: ['transactions-summary',period],
        queryFn: ()=>{
            if(period == 'daily'){
                return GetWeekTransactionsSummary()
            }else if(period == 'weekly'){
                return GetMonthTransactionsSummary()
            }else if(period=='monthly'){
                return GetYearTransactionsSummary()
            }else if(period == 'yearly'){
                return GetAllTransactionsSummary()
            }
        },
        // While the next period loads, keep showing the previous one instead of going back to
        // the loading state. The chart stays on screen and can animate to the new data.
        placeholderData: keepPreviousData,
        //staleTime: 60 * 60 * 1000
    })
}
