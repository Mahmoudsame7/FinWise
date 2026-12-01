import { useMutation } from "@tanstack/react-query"
import { Register, UpdateProfile } from "../../../networking/services/AuthService"
import { useExpenseStore } from "../../../context/useTransactionStore"
import { TokenManager } from "../../../networking/config/TokenManager"

export const useUpdateProfile = (userId:string,navigation:any,setModalVisible:(val:boolean)=>void) => {

    const {updateUser} = useExpenseStore()
    return useMutation({
        mutationFn: (data:any) => UpdateProfile(userId, data),
        onError: (error, variables, onMutateResult, context) => {
            // An error happened!
            setModalVisible(true)
            console.log('error happen in mutation while login')
            console.log(error)
        },
        onSuccess: async (data, variables, onMutateResult, context) => {
            // Boom baby!
            console.log('mutation done and user logged in successfully')
            
            updateUser(data)
            console.log(data)
            // await TokenManager.setTokens(data.accessToken,data.refreshToken)
            // navigation.navigate('AccountScreen')

            

        },
        onSettled: (data, error, variables, onMutateResult, context) => {
            // Error or success... doesn't matter!
            console.log('login mutation settled')
        },
    })

    
}