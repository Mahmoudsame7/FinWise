import { QueryClient, useMutation, useQueryClient } from "@tanstack/react-query"
import { DeleteTransaction, UpdateTransaction } from "../../../networking/services/TransactionsService";
import { useModalStore } from "../../../components/Modals/useModalStore";

// Every list or total that shows transactions must refetch after a change.
const refreshTransactionQueries = (client: QueryClient) => {
    client.invalidateQueries({ queryKey: ['transactions'] })
    client.invalidateQueries({ queryKey: ['summary'] })
    client.invalidateQueries({ queryKey: ['transactions-summary'] })
    client.invalidateQueries({ queryKey: ['search-transactions'] })
}

const showFailure = (error: any) => {
    useModalStore.getState().show(
        'failure',
        error?.message ?? 'Something went wrong, please try again.',
        'Action Failed',
    )
}

export const useUpdateTransaction = (navigation: any) => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: UpdateTransaction,
        onError: showFailure,
        onSuccess: (_data, variables) => {
            refreshTransactionQueries(client)
            // Go back to the list once the user closes the modal.
            useModalStore.getState().show(
                'transactionSuccess',
                `"${variables.data.title}" has been updated successfully.`,
                'Transaction Updated',
                () => navigation.goBack(),
            )
        },
    })
}

export const useDeleteTransaction = (navigation: any) => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: DeleteTransaction,
        onError: showFailure,
        onSuccess: () => {
            refreshTransactionQueries(client)
            useModalStore.getState().show(
                'transactionSuccess',
                'The transaction has been deleted.',
                'Transaction Deleted',
                () => navigation.goBack(),
            )
        },
    })
}
