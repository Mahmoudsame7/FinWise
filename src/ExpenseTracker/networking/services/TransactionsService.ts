import CustomFetch from "../CustomFetch";
import { endpoints } from "../endpoints";







export const GetTransactionsByPeriod = async (page:any,limit:any,period?:any,type?:any,accountId?:any,categoryId?:any) => {
    
  console.log(categoryId)
  let url = endpoints.transactionByPeriod+`?page=${page}&limit=${limit}`;
  
  if(period){
    url+=`&period=${period}`
  }
  if(type){
     url+=`&type=${type}`
  }
  if(accountId){
    url+=`&accountId=${accountId}`
  }
  if(categoryId){
    url+=`&categoryId=${categoryId}`
  }
  let response = await CustomFetch(url, {
    method: "GET",
    // bodyReq: data,
    callerName: "Get Transactions by period",
  });
  return response;
};


export const SearchTransactions = async (body:any) => {
    
  let url = endpoints.searchTransactions;
  
  
  let response = await CustomFetch(url, {
    method: "POST",
    bodyReq: body,
    callerName: "Search Transactions",
  });
  return response;
};

export const GetWeekTransactionsSummary = async () => {
    
  let response = await CustomFetch(endpoints.transactionWeekSummary, {
    method: "GET",
    // bodyReq: data,
    callerName: "Get week transactions summary",
  });
  return response;
};

export const GetMonthTransactionsSummary = async () => {
    
  let response = await CustomFetch(endpoints.transactionMonthSummary, {
    method: "GET",
    // bodyReq: data,
    callerName: "Get month transactions summary",
  });
  return response;
};


export const GetYearTransactionsSummary = async () => {
    
  let response = await CustomFetch(endpoints.transactionYearSummary, {
    method: "GET",
    // bodyReq: data,
    callerName: "Get year transactions summary",
  });
  return response;
};

export const GetAllTransactionsSummary = async () => {
    
  let response = await CustomFetch(endpoints.transactionAllSummary, {
    method: "GET",
    // bodyReq: data,
    callerName: "Get all transactions summary",
  });
  return response;
};

export const AddTransaction = async (data:any) => {
    
  let response = await CustomFetch(endpoints.transactions, {
    method: "POST",
    bodyReq: data,
    callerName: "Add Transaction",
  });
  return response;
};

// PATCH /transaction/:id with only the fields being changed.
export const UpdateTransaction = async ({ id, data }: { id: string, data: any }) => {

  let response = await CustomFetch(`${endpoints.transactions}/${id}`, {
    method: "PATCH",
    bodyReq: data,
    callerName: "Update Transaction",
  });
  return response;
};

// DELETE /transaction/:id
export const DeleteTransaction = async (id: string) => {

  let response = await CustomFetch(`${endpoints.transactions}/${id}`, {
    method: "DELETE",
    callerName: "Delete Transaction",
  });
  return response;
};

// Pie chart data: each category's share of income or expense over a period.
// period: 'week' | 'month' | 'year' | 'all', type: 'expense' | 'income'.
export const GetCategorySummary = async (period: string, type: string) => {
  let response = await CustomFetch(
    endpoints.transactionCategorySummary + `?period=${period}&type=${type}`,
    {
      method: "GET",
      callerName: "Get category summary",
    },
  );
  return response;
};
