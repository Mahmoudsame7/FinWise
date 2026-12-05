import { ActivityIndicator, Button, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { useColors } from "../../../utilities/Colors";
import { CompositeScreenProps, useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BoardingParamList, MainTabParamList } from "../../../navigator/types";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import Screen from "../../../components/Screen";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import FormField from "../../../components/FormField";
import { useCallback, useState } from "react";
import EncryptedStorage from "react-native-encrypted-storage";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { useSignup } from "../hooks/useSignup";
import LoginFailureModal from "../../../components/Modals/FailureModal";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateUserFormValues, createUserSchema } from "../types/signupTypes";
import { useThemeStore } from "../../../context/useThemeStore";

type Props = CompositeScreenProps<
    NativeStackScreenProps<BoardingParamList, "SignUpScreen">,
    NativeStackScreenProps<MainTabParamList>
>;



function SignUpScreen({ navigation }: Props) {
    const {theme} = useThemeStore()
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();
    
    
    
    const [passwordVisible, setPasswordVisible] = useState<boolean>(false)
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState<boolean>(false)
    const [modalVisible, setModalVisible] = useState(false)
    const { mutate: SignupMutate, isPending,error } = useSignup(navigation,setModalVisible)
    
    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting, isValid },
    } = useForm<CreateUserFormValues>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            fullName: "",
            email: "",
            password: "",
            confirmPassword: "",
            mobileNumber: "",
            dateOfBirth: new Date("2000-01-01"),
        },
        mode: "onSubmit", // Validate on change
    });


    return (
        <Screen hasBack={false} hasNotificationBtn={false} >

            <View style={{ height: 50, marginBottom: 20, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ ...GlobalStyles.textSemiBold20, fontSize: 30 }}>Create Account</Text>
            </View>

            <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, alignItems: 'center' }}>


                <View style={{ flex: 1, alignSelf: 'center', alignItems: 'center', paddingVertical: 30 }}>
                    <KeyboardAwareScrollView
                        contentContainerStyle={{ width: WINDOW_WIDTH - 60 }}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        bottomOffset={120}
                    >
                        <ScrollView contentContainerStyle={{ width: WINDOW_WIDTH - 60 }} showsVerticalScrollIndicator={false}>

                            <View style={{ gap: 15 }}>

                                <Controller
                                    control={control}
                                    name="fullName"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            fieldType="TextInput"
                                            value={value}
                                            onChange={onChange}
                                            title="Full Name"
                                            error={error?.message}
                                        />
                                    )}
                                />



                                <Controller
                                    control={control}
                                    name="email"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            fieldType="TextInput"
                                            value={value}
                                            onChange={onChange}
                                            title="Email"
                                            error={error?.message}
                                        />
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name="mobileNumber"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            fieldType="NumberInput"
                                            value={value}
                                            onChange={onChange}
                                            title="Mobile Number"
                                            error={error?.message}
                                        />
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name="dateOfBirth"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            fieldType="Date"
                                            value={value}
                                            onChange={onChange}
                                            title="Date of Birth"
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

                                <Controller
                                    control={control}
                                    name="confirmPassword"

                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <FormField
                                            fieldType="Password"
                                            value={value}
                                            onChange={onChange}
                                            title="Confirm Password"

                                            valueVisible={confirmPasswordVisible}
                                            setValueVisible={setConfirmPasswordVisible}

                                            error={error?.message}
                                        />
                                    )}
                                />

                              
                                <Text style={{ ...GlobalStyles.textRegular12, textAlign: 'center', width: '70%', alignSelf: 'center' }}>
                                    By continuing, you agree to <Text style={{ ...GlobalStyles.textSemiBold12, textAlign: 'center' }}>Terms of Use</Text> and <Text style={{ ...GlobalStyles.textSemiBold12, textAlign: 'center' }}>Privacy Policy</Text>.
                                </Text>

                                <TouchableOpacity
                                    
                                    onPress={handleSubmit((data) => {
                                        SignupMutate({
                                            firstName: data.fullName.split(' ')[0],
                                            lastName: data.fullName.split(' ')[1] || '',
                                            email: data.email,
                                            password: data.password,
                                            mobileNumber: data.mobileNumber,
                                            dateOfBirth: data.dateOfBirth.toISOString()
                                        })
                                    })}

                                    disabled={isSubmitting}
                                    style={{ height: 40, minWidth: 197, borderRadius: 20, backgroundColor: theme === 'light' ?   Colors.MainGreen : Colors.LightMainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', paddingHorizontal: 5 }}>
                                    {isPending || isSubmitting ? <ActivityIndicator size={10} color={Colors.DarkGreen} /> : <Text style={{ ...GlobalStyles.textSemiBold20,color: theme == 'light' ? Colors.Text : Colors.MainGreen }}>Sign Up</Text>}
                                </TouchableOpacity>

                                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
                                    <Text style={{ ...GlobalStyles.textLight13, alignSelf: 'center' }}>
                                        Already have an account?
                                    </Text>
                                    <TouchableOpacity onPress={() => {
                                        navigation.goBack()
                                    }}>
                                        <Text style={{ ...GlobalStyles.textLight13, color: Colors.LightMainGreen }}>Log In</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                        </ScrollView>
                    </KeyboardAwareScrollView>
                </View>


            </View>
            <LoginFailureModal
                setIsVisible={setModalVisible}
                isVisible={modalVisible}
                content={error?.message!}
            />
        </Screen>
    )
}

export default SignUpScreen