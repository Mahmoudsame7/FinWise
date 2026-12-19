import { create } from "zustand";
import { Transaction } from "../feature/Notifications/types/types";
import { GenerateYearExpenses } from "../utilities/GenerateRandomData";
import { getDailyTransactions, getMonthlyTransactions, getWeeklyTransactions } from "../utilities/TransactionHelpers";
import { CategoriesData } from "../data/CategoriesData";
import { SavingCategoriesData } from "../data/SavingCategoriesData";
import SecureStorage from "../utilities/SecureStorage";
import * as GLOBALS from "../utilities/Constants"
import { TokenManager } from "../networking/config/TokenManager";
import { Account } from "../types/Account";
import { clearQueryCache } from "../networking/config/queryClient";



interface TransactionStore {
  // expenses: Transaction[];
  // categories: {id:number,name:string}[]
  // savingCategories: {id:number,name:string}[]
  firstTime: boolean;
  user: any | null;
  initialLoad: boolean;
  accounts: Account[] | null;
  updateUser: (user:any) => void;
  login: (username:string) => void;
  logout: () => void;
  initializeApp: () => void;
  // initialize: () => void;
  // regenerate: () => void;
  // addNewExpense: (transaction: Transaction)=>void;
  // addNewCategory: (cat:{id:number,name:string})=>void;
  // addNewSavingCategory: (cat:{id:number,name:string})=>void;
}


export const useExpenseStore = create<TransactionStore>((set,get) => ({
  // expenses: [],
  // categories: CategoriesData,
  // savingCategories: SavingCategoriesData,
  initialLoad: true,
  firstTime: false,
  user: null,
  accounts: [],
  
  updateUser: async (user:any) => {
    set({user:user})
    await SecureStorage.setItem("USER",JSON.stringify(user))
  },

  login: async ( data:any) => {
    try{
      const {user,accessToken,refreshToken} = data;

      await SecureStorage.setItem("FIRST_TIME","false")
      await SecureStorage.setItem("USER",JSON.stringify(user))

      await TokenManager.setTokens(accessToken,refreshToken)

      set({
        initialLoad: false,
        firstTime: false,
        user: user,
        accounts: user.accounts,
        // expenses: GenerateYearExpenses
      })

      
    }catch(exp){
      set({firstTime: false,user: null,accounts:null})
    }
  },


  logout: async () => {
  try {
    console.log("LOGOUT START");

    await TokenManager.clear();

    console.log("Removing USER");

    await SecureStorage.removeItem("USER");

    const userAfterRemove =
      await SecureStorage.getItem("USER");

    console.log("USER AFTER REMOVE:", userAfterRemove);

    set({
      user: null,
    });

    await clearQueryCache();

    console.log("LOGOUT COMPLETE");

  } catch (error) {
    console.log("LOGOUT ERROR:", error);

    set({
      initialLoad: false,
      firstTime: false,
      user: null,
    });

    // Still remove the cached data, so the next user can't see it.
    await clearQueryCache().catch(() => {});
  }
},

  initializeApp: async () => {
      try {
        
        

        // await SecureStorage.clear();

        await TokenManager.initialize()

        const savedUser = await SecureStorage.getItem("USER")
        const firstTimeUsage = await SecureStorage.getItem("FIRST_TIME")
   
        console.log('Saved User', savedUser)
        console.log('First Time', firstTimeUsage)
        console.log('Access Token',TokenManager.getAccessToken())
        console.log('Refresh Token',TokenManager.getRefreshToken())

        if(savedUser == undefined) {
          if(firstTimeUsage == undefined){
            set({initialLoad: false,firstTime: true,user: null})
          }else if(firstTimeUsage == "false"){
            set({initialLoad: false,firstTime: false,user: null})
          }
        }
        else{
          
          set({
            initialLoad: false,
            firstTime: false,
            user: JSON.parse(savedUser),
            accounts: JSON.parse(savedUser).accounts ,
            // expenses: GenerateYearExpenses
          })
        }

       
      }catch(e){
        set({initialLoad: false,firstTime: true,user: null})
      }
  },

  // initialize: () =>
  //   set((state) => {
  //     if (state.expenses.length) return state;

  //     return {
  //       expenses: GenerateYearExpenses,
  //     };
  //   }),

  // regenerate: () =>
  //   set({
  //     expenses: GenerateYearExpenses,
  //   }),

  // addNewExpense: (transaction) =>
  // set((state) => {
  //   const newExpenses = [transaction,...state.expenses];
  //   const sortedExpenses = newExpenses.sort((a, b) =>
  //   `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));


  //   return {
  //     expenses: sortedExpenses,
  //   };
  // }),

  // addNewCategory: (cat:{id:number,name:string}) => 
  //   set((state)=>{
  //     const newCats = [cat,...state.categories];
  //     return {
  //     categories: newCats,
  //   };
  //   }),

  // addNewSavingCategory: (cat:{id:number,name:string}) => 
  //   set((state)=>{
  //     const newCats = [cat,...state.savingCategories];
  //     return {
  //     savingCategories: newCats,
  //   };
  //   }),
  
  

}));


TokenManager.setLogoutCallback(() => {
  useExpenseStore.getState().logout();
});