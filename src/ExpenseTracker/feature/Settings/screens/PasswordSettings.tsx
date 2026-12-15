import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native"
import Screen from "../../../components/Screen"
import { useColors } from "../../../utilities/Colors";
import { MainTabParamList, ProfileParamList, SettingsParamList } from "../../../navigator/types";
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import ProfileTile from "../../Profile/components/ProfileTile";
import ProfileSvg from "../../../assets/svg/ProfileSvg";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import NotificationSvg from "../../../assets/svg/NotificationSvg";
import { Key } from "iconsax-react-nativejs";
import { useState } from "react";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import FormField from "../../../components/FormField";
import { useThemeStore } from "../../../context/useThemeStore";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChangePasswordFormValues, changePasswordSchema } from "../types/changePasswordTypes";
import { useChangePassword } from "../hooks/useChangePassword";



type Props = CompositeScreenProps<
    NativeStackScreenProps<SettingsParamList, "PasswordSettings">,
    NativeStackScreenProps<MainTabParamList>
>;
function PasswordSettings({navigation}:Props){
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

    const [currentPasswordVisible,setCurrentPasswordVisible] = useState<boolean>(false)

    const [newPasswordVisible,setNewPasswordVisible] = useState<boolean>(false)

    const [confirmPasswordVisible,setConfirmPasswordVisible] = useState<boolean>(false)

    const user = useExpenseStore((state) => state.user)
    const { mutate: changePassword, isPending } = useChangePassword(user?.id || "", navigation)

    const { control, handleSubmit } = useForm<ChangePasswordFormValues>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    });


    return (
        <Screen title="Password Settings" onBack={() => { navigation.goBack() }} onNotificationPress={() => { navigation.navigate('Notifications') }}>
            <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: WINDOW_HEIGHT*0.07,paddingHorizontal:WINDOW_WIDTH*0.09, marginTop: 20,gap:30}}>
                <Controller
                    control={control}
                    name="currentPassword"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                        <FormField
                            fieldType="Password"
                            title="Current Password"
                            value={value}
                            onChange={onChange}
                            valueVisible={currentPasswordVisible}
                            setValueVisible={setCurrentPasswordVisible}
                            error={error?.message}
                        />
                    )}
                />


                <Controller
                    control={control}
                    name="newPassword"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                        <FormField
                            fieldType="Password"
                            title="New Password"
                            value={value}
                            onChange={onChange}
                            valueVisible={newPasswordVisible}
                            setValueVisible={setNewPasswordVisible}
                            error={error?.message}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                        <FormField
                            fieldType="Password"
                            title="Confirm Password"
                            value={value}
                            onChange={onChange}
                            valueVisible={confirmPasswordVisible}
                            setValueVisible={setConfirmPasswordVisible}
                            error={error?.message}
                        />
                    )}
                />
            

                  <TouchableOpacity
                        onPress={handleSubmit(({ currentPassword, newPassword }) => changePassword({ currentPassword, newPassword }))}
                        disabled={isPending}
                        style={{height: 36, minWidth: 169, borderRadius: 20, backgroundColor: Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginTop: 10,paddingHorizontal:5 }}>
                            {isPending ? <ActivityIndicator size={10} color={Colors.DarkGreen} /> : <Text style={{ ...GlobalStyles.textMedium15,color: theme == 'light' ? Colors.Text : Colors.MainGreen }}>Change Password</Text>}
                        </TouchableOpacity>
            </View>
        </Screen>
    )
}

export default PasswordSettings