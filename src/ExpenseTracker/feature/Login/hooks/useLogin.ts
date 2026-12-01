import { useMutation } from "@tanstack/react-query"
import { Login } from "../../../networking/services/AuthService"
import { useExpenseStore } from "../../../context/useTransactionStore"
import { TokenManager } from "../../../networking/config/TokenManager"
import { useModalStore } from "../../../components/Modals/useModalStore"

export const useLogin = (navigation:any,setModalVisible:(val:boolean)=>void) => {
   

    const {login} = useExpenseStore()
    const {show} = useModalStore()
    return useMutation({
        mutationFn: Login,
        onError: (error, variables, onMutateResult, context) => {
            show('failure',error.message,'Login Failed')
        },
        onSuccess: async (data, variables, onMutateResult, context) => {
            if(data.user.accounts.length == 0){
                await TokenManager.setTokens(data.accessToken,data.refreshToken)
                navigation.navigate('AccountScreen')
            }else{
                login(data)
            }
        },
        onSettled: (data, error, variables, onMutateResult, context) => {
            // Error or success... doesn't matter!
            console.log('login mutation settled')
        },
    })

    
}