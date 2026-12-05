import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native"
import { useColors } from "../../../utilities/Colors";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BoardingParamList, MainTabParamList } from "../../../navigator/types";
import { WINDOW_WIDTH } from "../../../utilities/Constants";
import Screen from "../../../components/Screen";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import FormField from "../../../components/FormField";
import { useCallback, useState } from "react";

import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics'
import { useLogin } from "../hooks/useLogin";
import LoginFailureModal from "../../../components/Modals/FailureModal";


import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginFormValues, loginSchema } from "../types/loginTypes";
import { useThemeStore } from "../../../context/useThemeStore";

type Props = CompositeScreenProps<
    NativeStackScreenProps<BoardingParamList, "LoginScreen">,
    NativeStackScreenProps<MainTabParamList>
>;



function LoginScreen({ navigation }: Props) {
    const {theme} = useThemeStore()
    
    const Colors = useColors();
    
    const GlobalStyles = useGlobalStyles();

    const [passwordVisible, setPasswordVisible] = useState<boolean>(false)
    const [modalVisible, setModalVisible] = useState(false)
    const { mutate: mutateLogin, isPending, error } = useLogin(navigation, setModalVisible)
    const rnBiometrics = new ReactNativeBiometrics()


    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            username: "",
            password: "",
        },
        mode: "onSubmit", // Validate on change
    });

    const handleSubmitForm = (data: LoginFormValues) => {
        mutateLogin({ email: data.username, password: data.password });
    }

    const CheckBio = (msg: any) => {

        rnBiometrics.simplePrompt({ promptMessage: msg })
            .then(async (resultObject) => {
                const { success } = resultObject
                if (success) {
                    // setUsername("mahmoud@s.com")
                    // setPassword("123456")

                    // setTimeout(async()=>{
                    //     await login(username!)
                    // },1000)
                }
            })
            .catch(() => {
                console.log('biometrics failed')
            })
    }
    const UseBiometricAuth = useCallback(() => {

        try {
            rnBiometrics.isSensorAvailable()
                .then((resultObject) => {
                    const { available, biometryType } = resultObject

                    if (available && biometryType === BiometryTypes.TouchID) {
                        console.log('TouchID is supported')
                    } else if (available && biometryType === BiometryTypes.FaceID) {
                        console.log('FaceID is supported')
                        CheckBio('Confirm your FaceID to access your account')
                    } else if (available && biometryType === BiometryTypes.Biometrics) {
                        console.log('Biometrics is supported')
                    } else {
                        console.log('Biometrics not supported')
                    }

                })
        } catch (err) {
            console.log('biometrics error', err)
        }
    }, [])


    return (
        <Screen hasBack={false} hasNotificationBtn={false} >

            <View style={{ height: 100, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ ...GlobalStyles.textSemiBold20, fontSize: 30 }}>Welcome</Text>
            </View>


            <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, gap: 50, borderTopLeftRadius: 50, borderTopRightRadius: 50, alignItems: 'center', justifyContent: 'center' }}>




                <View style={{ gap: 20, width: WINDOW_WIDTH - 60 }}>


                    <Controller
                        control={control}
                        name="username"

                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <FormField
                                fieldType="TextInput"
                                value={value}
                                onChange={onChange}
                                title="Username Or Email"
                                error={error?.message}
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="password"

                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <FormField
                                fieldType="Password"
                                value={value}
                                onChange={onChange}
                                title="Password"

                                valueVisible={passwordVisible}
                                setValueVisible={setPasswordVisible}

                                error={error?.message}
                            />
                        )}
                    />
                </View>

                <View style={{ alignItems: 'center', gap: 10, width: WINDOW_WIDTH - 60 }}>
                    <TouchableOpacity
                        onPress={handleSubmit(handleSubmitForm)}

                        disabled={isSubmitting}
                        style={{ height: 40, minWidth: 197, borderRadius: 20, opacity: isSubmitting ? 0.5 : 1, backgroundColor: theme === 'light' ?   Colors.MainGreen : Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', paddingHorizontal: 5 }}>
                        {isPending || isSubmitting ? <ActivityIndicator size={10} color={Colors.DarkGreen} /> : <Text style={{ ...GlobalStyles.textSemiBold20, color: theme == 'light' ? Colors.Text : Colors.MainGreen }}>Log In</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity>
                        <Text style={{ ...GlobalStyles.textSemiBold12, fontSize: 14 }}>Forgot Password ?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => {
                            navigation.navigate("SignUpScreen")
                        }}
                        style={{ height: 40, minWidth: 197, borderRadius: 20, backgroundColor: Colors.LightGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', paddingHorizontal: 5 }}>
                        <Text style={{ ...GlobalStyles.textSemiBold20,color: theme == 'light' ? Colors.Text : Colors.MainGreen }}>Sign Up</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => {
                        UseBiometricAuth()
                    }}>

                        <Text style={{ ...GlobalStyles.textSemiBold12, fontSize: 14 }}>Use <Text style={{ ...GlobalStyles.textSemiBold12, fontSize: 14, color: Colors.LightMainGreen }}>Fingerprint</Text> To Access</Text>
                    </TouchableOpacity>
                </View>





            </View>


            {/* <LoginFailureModal
                setIsVisible={setModalVisible}
                isVisible={modalVisible}
                cancelHandler={() => { }}
                handler={() => { }}
                content={error?.message!}
            /> */}

        </Screen>
    )
}

export default LoginScreen