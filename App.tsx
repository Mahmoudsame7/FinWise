/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, StatusBar, StyleSheet, Text, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ExpenseNavigator from './src/ExpenseTracker/navigator/ExpenseNavigator';
import MultiStoryScreen from './src/StoryExample/MultiStoryScreen';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { persistOptions, queryClient } from './src/ExpenseTracker/networking/config/queryClient';
import NetworkStatusModal from './src/ExpenseTracker/components/Modals/NetworkStatusModal';
import { useOutboxSync } from './src/ExpenseTracker/hooks/useOutbox';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import ModalsManager from './src/ExpenseTracker/components/Modals/ModalsManager';
import { useThemeStore } from './src/ExpenseTracker/context/useThemeStore';
import { useEffect } from 'react';
import { queryCacheStorage } from './src/ExpenseTracker/networking/config/QueryCacheStorage';
import SecureStorage from './src/ExpenseTracker/utilities/SecureStorage';
import { deleteMMKV } from 'react-native-mmkv';


function App() {
  
  const { theme, loadTheme } = useThemeStore()

  // Loads transactions that were saved while offline (automatic sync is off for now).
  useOutboxSync()

  // Restore the light/dark choice saved from the Profile toggle.
  useEffect(() => {
    loadTheme()
  }, [loadTheme])

  useEffect(() => {
    const fetchData = async () => {
      try {
        // const cachedData = await queryCacheStorage.getItem('FINWISE_QUERY_CACHE');
        // console.log('Cached Data:', cachedData);
        
         const savedKey = await SecureStorage.getItem('query_cache_key');
          if (savedKey) {
             await SecureStorage.removeItem('query_cache_key');
          }

          // No key: either first launch, or Keychain was reset. A cache left from before can't be
          // decrypted without its old key, so delete it and start empty.
          deleteMMKV('finwise-query-cache');

      } catch (error) {
        console.error('Error fetching cached data:', error);
      }
    };

    // fetchData();
  }, []);
  

  return (
    <SafeAreaProvider>
        <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      {/* <StoryNavigator/> */}
      <KeyboardProvider>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
        <ExpenseNavigator />
        <ModalsManager />
        <NetworkStatusModal />
        </KeyboardProvider>
      </PersistQueryClientProvider>
   
    </SafeAreaProvider>
  );
}

function StoryNavigator(){
  const Stack = createNativeStackNavigator();
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <NavigationContainer>
        <Stack.Navigator 
        screenOptions={{
          // title: "Test",
          statusBarAnimation:'slide',
          statusBarStyle: isDarkMode ? 'light' : 'dark',
          // contentStyle:{
          //   // backgroundColor:'red', 
          // },
          
          // animationMatchesGesture: false,
          
          // fullScreenGestureEnabled: false,
          // fullScreenGestureShadowEnabled: true,
          
        }}
        >
          <Stack.Screen 
           name='Login'
           component={StoryLoginScreen}
          />
          <Stack.Screen 
         
           name='Home'
           component={MultiStoryScreen}
          />
        </Stack.Navigator>
    </NavigationContainer>
  )
}
export type RootStackParamList = {
  Home: undefined;
};
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
function StoryLoginScreen(){
  const navigation = useNavigation<NavigationProp>()
  return(
    <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
        <Text style={{fontSize:20}}>Login Screen</Text>
        <Button  title='Next' onPress={()=>{
              navigation.navigate("Home")
          }}/>
    </View>
  )
}







export default App;
