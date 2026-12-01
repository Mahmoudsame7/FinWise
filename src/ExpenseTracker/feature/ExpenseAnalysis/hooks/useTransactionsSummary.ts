import { useQuery } from "@tanstack/react-query"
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
        staleTime: 60 * 60 * 1000
    })
}