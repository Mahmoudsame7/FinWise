import { useMutation } from "@tanstack/react-query"
import { Register, UpdateProfile } from "../../../networking/services/AuthService"
import { useExpenseStore } from "../../../context/useTransactionStore"
import { TokenManager } from "../../../networking/config/TokenManager"
import { useModalStore } from "../../../components/Modals/useModalStore"
import { getErrorMessage } from "../../../hooks/useCategoryMutations"

export const useUpdateProfile = (userId:string,navigation:any) => {

    const {updateUser} = useExpenseStore()
    return useMutation({
        mutationFn: (data:any) => UpdateProfile(userId, data),
        onError: (error, variables, onMutateResult, context) => {
            // An error happened!
            useModalStore.getState().show('failure', getErrorMessage(error), 'Update Failed')
            console.log(error)
        },
        onSuccess: async (data, variables, onMutateResult, context) => {
            // The response has no accounts, so merge it to keep the ones we already have.
            updateUser({ ...useExpenseStore.getState().user, ...data })
            useModalStore.getState().show(
                'transactionSuccess',
                'Your profile has been updated successfully.',
                'Profile Updated',
            )
        },
        onSettled: (data, error, variables, onMutateResult, context) => {
            // Error or success... doesn't matter!
            console.log('login mutation settled')
        },
    })

    
}