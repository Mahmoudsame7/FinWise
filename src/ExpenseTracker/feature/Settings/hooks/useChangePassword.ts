import { useMutation } from "@tanstack/react-query";
import { ChangePassword } from "../../../networking/services/AuthService";
import { TokenManager } from "../../../networking/config/TokenManager";
import { useModalStore } from "../../../components/Modals/useModalStore";
import { getErrorMessage } from "../../../hooks/useCategoryMutations";

export const useChangePassword = (userId: string, navigation: any) => {
    return useMutation({
        mutationFn: (data: { currentPassword: string; newPassword: string }) => ChangePassword(userId, data),
        onError: (error) => {
            // e.g. 401 "Current password is incorrect"
            useModalStore.getState().show('failure', getErrorMessage(error), "Couldn't Change Password");
        },
        onSuccess: async (data) => {
            // The backend revokes every old refresh token, so the new pair must replace ours.
            await TokenManager.setTokens(data.accessToken, data.refreshToken);

            useModalStore.getState().show(
                'transactionSuccess',
                'Your password has been changed. Other devices will be logged out.',
                'Password Changed',
                () => navigation.goBack(),
            );
        },
    });
};
