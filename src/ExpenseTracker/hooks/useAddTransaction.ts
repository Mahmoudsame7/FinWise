import { useMutation, useQueryClient } from "@tanstack/react-query"
import { AddTransaction } from "../networking/services/TransactionsService";
import { useModalStore } from "../components/Modals/useModalStore";

export const useAddTransaction = (navigation: any) => {
   

    const client  = useQueryClient();
    return useMutation({
        mutationFn: AddTransaction,
        onError: (error, variables, onMutateResult, context) => {
            // An error happened!

            useModalStore.getState().show(
                'failure',
                'Something wrong happen !, please try again',
                'Action Failed'
            )

            console.log('error happen in mutation while adding transaction')
            console.log(error)
        },
        onSuccess: async (data, variables, onMutateResult, context) => {
            // Boom baby!
            console.log('mutation done and user logged in successfully')
            client.invalidateQueries({ queryKey: ['transactions'] })
            client.invalidateQueries({ queryKey: ['summary'] })
            client.invalidateQueries({queryKey:['transactions-summary']})

            // Show the modal over the add screen; go back once the user closes it.
            useModalStore.getState().show(
                'transactionSuccess',
                `"${variables.title}" has been added successfully.`,
                'Transaction Added',
                () => navigation.goBack(),
            )

        },
        onSettled: (data, error, variables, onMutateResult, context) => {
            // Error or success... doesn't matter!
            console.log('login mutation settled')
        },
    })

    
}