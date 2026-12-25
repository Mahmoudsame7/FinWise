import { useMutation } from "@tanstack/react-query"
import { useModalStore } from "../components/Modals/useModalStore";
import { submitTransaction } from "../networking/transactionOutbox";

export const useAddTransaction = (navigation: any) => {
    return useMutation({
        // Saves the transaction on the device, then sends it (see networking/transactionOutbox.ts).
        // It also refreshes the transaction queries once the server has it.
        mutationFn: submitTransaction,
        // Run while offline too. By default React Query would pause it until the connection is back.
        networkMode: 'always',
        onError: (error) => {
            useModalStore.getState().show(
                'failure',
                'Something wrong happen !, please try again',
                'Action Failed'
            )
            console.log('error happen in mutation while adding transaction')
            console.log(error)
        },
        onSuccess: (result, variables) => {
            const isQueued = result === 'queued'
            // Show the modal over the add screen; go back once the user closes it.
            useModalStore.getState().show(
                'transactionSuccess',
                isQueued
                    ? `"${variables.title}" is saved on this device. Tap the sync icon to send it when you're online.`
                    : `"${variables.title}" has been added successfully.`,
                isQueued ? 'Saved on This Device' : 'Transaction Added',
                () => navigation.goBack(),
            )
        },
    })
}
