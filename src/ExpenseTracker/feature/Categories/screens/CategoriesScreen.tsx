import { ActivityIndicator, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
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
import { useState } from "react";
import { getTotalIncome, getTotalTransactions } from "../../../utilities/TransactionHelpers";
import Animated, { FadeIn } from "react-native-reanimated";
import { useCategories } from "../../../hooks/useCategories";
import { useSummary } from "../../../hooks/useSummary";
import { useAddCategory, useDeleteCategory, useUpdateCategory } from "../../../hooks/useCategoryMutations";
import { Category } from "../../../networking/services/CategoriesService";
import CategoryFormModal from "../../../components/Modals/CategoryFormModal";
import { useModalStore } from "../../../components/Modals/useModalStore";
import PencilSvg from "../../../assets/svg/PencilSvg";
import { formatMoney, isWaitingForNetwork } from "../../../utilities/QueryHelpers";
import OfflineEmptyState from "../../../components/OfflineEmptyState";

type Props = CompositeScreenProps<
  NativeStackScreenProps<CategoriesParamList, "Categories">,
  NativeStackScreenProps<MainTabParamList>
>;





function CategoriesScreen({ navigation }: Props) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();



  // Add / edit modal. editing = the user category being renamed, null when adding.
  const [modalVisible,setModalVisible] = useState(false)
  const [editing,setEditing] = useState<Category | null>(null)

  const addCategory = useAddCategory()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

  const openAdd = () => {
    setEditing(null)
    setModalVisible(true)
  }

  // Only the user's own categories can be edited; app defaults are read-only.
  const openEdit = (category: Category) => {
    if (category.isDefault) return
    setEditing(category)
    setModalVisible(true)
  }

  const confirmDelete = (category: Category) => {
    useModalStore.getState().confirm(
      'Delete Category',
      `Delete "${category.title}"? This can't be undone.`,
      () => deleteCategory.mutate(category.id),
      'Delete',
      'danger',
    )
  }
  
  const {data:summary,isLoading:summaryLoading,isError:summaryError} = useSummary()
  const {data:categories,isLoading,isError,fetchStatus:categoriesFetchStatus} = useCategories()


  return (
    <Screen title="Categories" onBack={() => navigation.goBack()} onNotificationPress={() => navigation.navigate('Notifications')}>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 40, marginTop: 30 }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <IncomeSvg color={Colors.Text} />
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Balance</Text>
          </View>
          {summaryLoading ? <ActivityIndicator size={30} color={Colors.LightMainGreen}/> : <Text style={{ ...GlobalStyles.textBold24, color: 'white' }}>{formatMoney(summary?.totalBalance)}</Text> }
        </View>
        <View style={{ width: 2, backgroundColor: Colors.LightGreen }} />
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <ExpensesSvg color={Colors.Text}/>
            <Text style={{ ...GlobalStyles.textRegular12 }}>Total Expense</Text>
          </View>
          {summaryLoading ? <ActivityIndicator size={30} color={Colors.LightMainGreen}/> : <Text style={{ ...GlobalStyles.textBold24, color: Colors.OceanBlue }}>{formatMoney(summary?.totalExpense, "-")}</Text>}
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
                  <ActivityIndicator size={30} color={Colors.LightMainGreen}/>
              </View>
                : isWaitingForNetwork({ data: categories, fetchStatus: categoriesFetchStatus }) ?
              <OfflineEmptyState subject="Your categories" />
                :
               <View style={{ width: WINDOW_WIDTH - 50, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12}}>

              {(categories ?? []).map((item:Category) => {
                return (
                  <View  key={item.id} style={{ width: (WINDOW_WIDTH - 50) / 3 - 8, justifyContent: 'center', alignItems: 'center',marginVertical:8 }}>
                    <TouchableOpacity 
                    onLongPress={()=>openEdit(item)}
                    delayLongPress={300}
                    onPress={()=>{
                    
                      if(item.title == 'Savings'){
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
                    {/* Edit badge on the user's own categories (long-press the tile works too) */}
                    {!item.isDefault && (
                      <Pressable
                        onPress={()=>openEdit(item)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${item.title}`}
                        style={({pressed})=>({ position: 'absolute', top: -6, right: -6, width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.LightMainGreen, borderWidth: 2, borderColor: Colors.HoneyDew, justifyContent: 'center', alignItems: 'center', opacity: pressed ? 0.7 : 1 })}
                      >
                        <PencilSvg color={Colors.IconHoneyDew} width={15} height={15} />
                      </Pressable>
                    )}
                    <Text style={{ ...GlobalStyles.textMedium15, marginTop: 5, }} numberOfLines={1}>{item.title}</Text>
                  </View>
                )
              })}

               <View style={{ width: (WINDOW_WIDTH - 50) / 3 - 8, justifyContent: 'center', alignItems: 'center' }}>
                <TouchableOpacity onPress={openAdd} style={{ width: '100%', height: 105, backgroundColor: Colors.LightBlue, borderRadius: 25, justifyContent: 'center', alignItems: 'center' }}>
                  <PlusSvg color={Colors.IconHoneyDew} width={50} height={50} />
                </TouchableOpacity>
                <Text style={{ ...GlobalStyles.textMedium15, marginTop: 5 }}>More</Text>
              </View>

              </View>

                
              
            }

           

          


        </ScrollView>

      </View>
      

      <CategoryFormModal
        isVisible={modalVisible}
        setIsVisible={setModalVisible}
        mode={editing ? 'edit' : 'add'}
        initialTitle={editing?.title ?? ''}
        onSubmit={(title) =>
          editing
            ? updateCategory.mutateAsync({ id: editing.id, title })
            : addCategory.mutateAsync({ title })
        }
        onDelete={editing ? () => confirmDelete(editing) : undefined}
      />


    </Screen>
  )
}
export default CategoriesScreen;