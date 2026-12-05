import { useMutation, useQuery } from "@tanstack/react-query"
import { Login } from "../networking/services/AuthService"
import { useExpenseStore } from "../context/useTransactionStore"
import { FetchAccountsSummary } from "../networking/services/AccountsService"

export const useSummary = () => {
    return useQuery({
        queryKey: ['summary'],
        queryFn: FetchAccountsSummary,
        // staleTime: 1000
        // staleTime: 60000,
       
        // staleTime: 60 * 60 * 1000

    })
}