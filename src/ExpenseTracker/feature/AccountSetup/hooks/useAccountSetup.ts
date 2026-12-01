import { useMutation } from "@tanstack/react-query"
import { Login } from "../../../networking/services/AuthService"
import { useExpenseStore } from "../../../context/useTransactionStore"
import { TokenManager } from "../../../networking/config/TokenManager"
import { AddAccount } from "../../../networking/services/AccountsService"

export const useAccountSetup = (navigation:any) => {
    
    const {logout} = useExpenseStore()

    return useMutation({
        mutationFn: AddAccount,
        onError: (error, variables, onMutateResult, context) => {
            // An error happened!
            console.log('error happen in mutation while login')
            console.log(error)
        },
        onSuccess: async (data, variables, onMutateResult, context) => {
            // Boom baby!
            console.log('mutation done and user logged in successfully')
            console.log(data)
            await logout()
            navigation.navigate('LoginScreen')

        },
        onSettled: (data, error, variables, onMutateResult, context) => {
            // Error or success... doesn't matter!
            console.log('login mutation settled')
        },
    })

    
}