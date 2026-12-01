import { ActivityIndicator, Image, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import Screen from "../../../components/Screen";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { useColors } from "../../../utilities/Colors";
import { MainTabParamList, ProfileParamList } from "../../../navigator/types";
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import FormField from "../../../components/FormField";
import { useState } from "react";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { Controller, useForm } from "react-hook-form";
import { UpdateUserFormValues, updateUserSchema } from "../types/editProfileTypes";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdateProfile } from "../hooks/useUpdateProfile";


type Props = CompositeScreenProps<
    NativeStackScreenProps<ProfileParamList, "EditProfile">,
    NativeStackScreenProps<MainTabParamList>
>;
function EditProfile({navigation}:Props){
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

     const {logout,user} = useExpenseStore()
    console.log("user",user)
        
    
    const [fullname,setFullname] = useState<string|null>(user?.firstName + " " + user?.lastName || null)
    const [email,setEmail] = useState<string|null>(user?.email || null)
    const [phone,setPhone] = useState<string|null>(user?.mobileNumber || null)

    const [pushNotificationsEnabled,setPushNotificationsEnabled] = useState(false)
    const [darkThemeEnabled,setDarkThemeEnabled] = useState(false)
    const [modalVisible,setModalVisible] = useState(false)
    const {mutate:UpdateUserProfile,isPending,error} = useUpdateProfile(user?.id || "",navigation,setModalVisible)

     const {
            control,
            handleSubmit,
            formState: { errors, isSubmitting, isValid },
        } = useForm<UpdateUserFormValues>({
            resolver: zodResolver(updateUserSchema),
            defaultValues: {
                fullName: user?.firstName + " " + user?.lastName || "",
                email: user?.email || "",
                mobileNumber: user?.mobileNumber || "",
                dateOfBirth: new Date(user?.dateOfBirth) || new Date("2000-01-01"),
            },
            mode: "onSubmit", // Validate on change
        });

    return (
         <Screen title="Edit Profile" onBack={() => navigation.goBack()} onNotificationPress={() => navigation.navigate('Notifications')}>
            <View style={{ bottom: 0, left: 0, right: 0, position: 'absolute', height: WINDOW_HEIGHT * 0.8, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20 }}>

                <View style={{ position: 'absolute', top: -50, left: WINDOW_WIDTH / 2 - 50, width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.LightGreen }}>
                    <Image
                        source={require('../../../assets/images/avatar2.png')}

                        style={{ width: '100%', height: '100%' }}
                    />
                </View>

                <Text style={{ ...GlobalStyles.textBold20, alignSelf: 'center', marginTop: 25 }}>John Smith</Text>
                <Text style={{ ...GlobalStyles.textMedium13, alignSelf: 'center' }}>ID : 12312902</Text>

                <View style={{ flex: 1, marginTop: 30, paddingHorizontal: WINDOW_WIDTH*0.08 }}>
                    <ScrollView contentContainerStyle={{paddingBottom:WINDOW_HEIGHT*0.1+10}}>
                    <Text style={{...GlobalStyles.textSemiBold20}}>Account Settings</Text>
                    
                    <View style={{gap:20,marginTop:20}}>
                        
                        
                        {/* <FormField  fieldType="TextInput" title="Full Name" value={fullname} onChange={setFullname} />
                        
                        <FormField  fieldType="TextInput" title="Phone" value={phone} onChange={setPhone} />

                        <FormField  fieldType="TextInput" title="Email Address" value={email} onChange={setEmail} /> */}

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
                        
                        
                        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                            <Text style={{...GlobalStyles.textMedium15}}>Push Notifications</Text>
                            <Switch onValueChange={()=>{
                                setPushNotificationsEnabled(!pushNotificationsEnabled)
                            }}
                                value={pushNotificationsEnabled} trackColor={{ true: Colors.MainGreen }} />
                        </View>

                        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                            <Text style={{...GlobalStyles.textMedium15}}>Dark Theme</Text>
                            <Switch onValueChange={()=>{
                                setDarkThemeEnabled(!darkThemeEnabled)
                            }}
                                value={darkThemeEnabled} trackColor={{ true: Colors.MainGreen }} />
                        </View>

                         <TouchableOpacity
                       
                        onPress={handleSubmit((data) => {
                            UpdateUserProfile({
                                firstName: data.fullName.split(" ")[0],
                                lastName: data.fullName.split(" ")[1] || "",
                                email: data.email,
                                mobileNumber: data.mobileNumber,
                                dateOfBirth: data.dateOfBirth.toISOString().split('T')[0],
                            })
                            
                        })}
                        disabled={isSubmitting}
                        style={{height: 36, minWidth: 169, borderRadius: 20, backgroundColor: Colors.MainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginTop: 10,paddingHorizontal:5 }}>
                            {isPending || isSubmitting ? <ActivityIndicator size={10} color={Colors.DarkGreen} /> : <Text style={{ ...GlobalStyles.textMedium15 }}>Update Profile</Text>}
                        </TouchableOpacity>
                    </View>
                    </ScrollView>

                </View>
            </View>
        </Screen>
    )
}

export default EditProfile;