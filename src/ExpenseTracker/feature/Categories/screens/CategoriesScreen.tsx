import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useColors } from "../../../utilities/Colors";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import IncomeSvg from "../../../assets/svg/IncomeSvg";
import CheckSvg from "../../../assets/svg/CheckSvg";
import ExpensesSvg from "../../../assets/svg/ExpensesSvg";
import PlusSvg from "../../../assets/svg/PlusSvg";
import Screen from "../../../components/Screen";
import { CategoriesParamList, MainTabParamList, RootTabParamList } from "../../../navigator/types";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CompositeScreenProps, useNavigation } from '@react-navigation/native';
import { CategoriesData } from "../../../data/CategoriesData";
import CategoryIcon from "../components/CategoryIcon";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utilities/Constants";
import ReactNativeModal from "react-native-modal";
import { useMemo, useState } from "react";
import { useExpenseStore } from "../../../context/useTransactionStore";
import { getTotalIncome, getTotalTransactions } from "../../../utilities/TransactionHelpers";
import Animated, { FadeIn } from "react-native-reanimated";
import { useCategories } from "../../../hooks/useCategories";
import { useSummary } from "../../../hooks/useSummary";

type Props = CompositeScreenProps<
  NativeStackScreenProps<CategoriesParamList, "Categories">,
  NativeStackScreenProps<MainTabParamList>
>;





function CategoriesScreen({ navigation }: Props) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();



  const [modalVisible,setModalVisible] = useState(false)
  const [newCategory,setNewCategory] = useState<string | null>(null)

  const {addNewCategory} = useExpenseStore()
  
  const {data:summary,isLoading:summaryLoading,isError:summaryError} = useSummary()
  const {data:categories,isLoading,isError} = useCategories()


  return (
    <Screen title="Categories" onBack={() => navigation.goBack()} onNotificationPress={() => navigation.navigate('Notifications')}>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 40, marginTop: 30 }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <IncomeSvg color={Colors.Text} />
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Balance</Text>
          </View>
          {summaryLoading ? <ActivityIndicator size={30} color={Colors.MainGreen}/> : <Text style={{ ...GlobalStyles.textBold24, color: 'white' }}>${summary.totalBalance}</Text> }
        </View>
        <View style={{ width: 2, backgroundColor: Colors.LightGreen }} />
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <ExpensesSvg color={Colors.Text}/>
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Expense</Text>
          </View>
          {summaryLoading ? <ActivityIndicator size={30} color={Colors.MainGreen}/> : <Text style={{ ...GlobalStyles.textBold24, color: Colors.OceanBlue }}>-${summary.totalExpense}</Text>}
        </View>
      </View>
      <View style={{ marginHorizontal: 40, height: 27, backgroundColor: 'black', borderRadius: 14, justifyContent: 'center', marginTop: 10 }}>
        <Text style={{ ...GlobalStyles.textRegular12,  marginHorizontal: 20,color:Colors.IconHoneyDew }}>30%</Text>
        <View style={{ position: 'absolute', height: 27, right: 0, bottom: 0, backgroundColor: Colors.HoneyDew, width: '70%', borderRadius: 14, justifyContent: 'center', alignItems: 'flex-end' }}>
          <Text style={{ ...GlobalStyles.textMedium13, marginHorizontal: 20 }}>$20,000.00</Text>
        </View>
      </View>
      <View style={{ marginTop: 10, gap: 5, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginHorizontal: 40 }}>
        <CheckSvg  color={Colors.Text}/>
        <Text style={{ ...GlobalStyles.textRegular15 }}>30% Of Your Expenses, Looks Good</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: Colors.HoneyDew, borderTopLeftRadius: 50, borderTopRightRadius: 50, paddingTop: 30, marginTop: 20 }}>
        <ScrollView contentContainerStyle={{paddingBottom: WINDOW_HEIGHT*0.1+10,flexGrow:1}}>


            
            {
              isLoading ? 
              <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
                  <ActivityIndicator size={30} color={Colors.MainGreen}/>
              </View>
                :
               <View style={{ width: WINDOW_WIDTH - 50, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12}}>

              {categories.map((item:any, index:any) => {
                return (
                  <View  key={item.id} style={{ width: (WINDOW_WIDTH - 50) / 3 - 8, justifyContent: 'center', alignItems: 'center',marginVertical:8 }}>
                    <TouchableOpacity 
                    onPress={()=>{
                    
                      if(item.name == 'Savings'){
                        navigation.navigate('SavingCategories')
                      }
                      else{
                        navigation.navigate('CategoryExpenses',{
                          title: item.title,
                          id: item.id
                        })
                      }
                    }}
                    style={{ width: '100%', height: 105, backgroundColor: Colors.LightBlue, borderRadius: 25, justifyContent: 'center', alignItems: 'center' }}>
                      
                      <CategoryIcon name={item.title} size={60} color={Colors.IconHoneyDew}/>

                    </TouchableOpacity>
                    <Text style={{ ...GlobalStyles.textMedium15, marginTop: 5, }} numberOfLines={1}>{item.title}</Text>
                  </View>
                )
              })}

               <View style={{ width: (WINDOW_WIDTH - 50) / 3 - 8, justifyContent: 'center', alignItems: 'center' }}>
                <TouchableOpacity onPress={()=>setModalVisible(true)} style={{ width: '100%', height: 105, backgroundColor: Colors.LightBlue, borderRadius: 25, justifyContent: 'center', alignItems: 'center' }}>
                  <PlusSvg color={Colors.IconHoneyDew} width={50} height={50} />
                </TouchableOpacity>
                <Text style={{ ...GlobalStyles.textMedium15, marginTop: 5 }}>More</Text>
              </View>

              </View>

                
              
            }

           

          


        </ScrollView>

      </View>
      

      <ReactNativeModal 
      backdropOpacity={0.3}
      
      isVisible={modalVisible}
      >
        <View style={{width:WINDOW_WIDTH-70,alignSelf:'center',backgroundColor:Colors.HoneyDew,alignItems:'center',justifyContent:'center',borderRadius:10,paddingHorizontal:30,paddingVertical:50,gap:15,}}>
          <Text style={{...GlobalStyles.textBold20}}>New Category</Text>
          <View 
          style={{width:'100%',backgroundColor:Colors.LightGreen,borderRadius:18,height:37}}>
            <TextInput 
            onChangeText={(val)=>setNewCategory(val)}
            style={{marginHorizontal:20,height:'100%',...GlobalStyles.textMedium15}}
            placeholderTextColor={Colors.MainGreen}
            placeholder="Write..."
            />
          </View>

          <TouchableOpacity 
          onPress={()=>{
            addNewCategory({
              id: categories.length+1,
              name: newCategory!
            })
            setModalVisible(false)
          }}
          style={{ height: 36, width: '60%', borderRadius: 20, backgroundColor: Colors.MainGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center' }}>
                            <Text style={{ ...GlobalStyles.textMedium15 }}>Save</Text>
                        </TouchableOpacity>

          <TouchableOpacity 
          onPress={()=>{
            
            setModalVisible(false)
          }}
          style={{ height: 36, width: '60%', borderRadius: 20, backgroundColor: Colors.LightGreen, justifyContent: 'center', alignItems: 'center', alignSelf: 'center' }}>
                            <Text style={{ ...GlobalStyles.textMedium15 }}>Cancel</Text>
                        </TouchableOpacity>
          
        </View>
      </ReactNativeModal>


    </Screen>
  )
}
export default CategoriesScreen;