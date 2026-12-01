import { TokenManager } from "../config/TokenManager";
import CustomFetch from "../CustomFetch";
import { endpoints } from "../endpoints";



export const FetchAccounts = async () => {
    
  let response = await CustomFetch(endpoints.accounts, {
    method: "GET",
    token: TokenManager.getAccessToken()!,
    // bodyReq: data,
    callerName: "Fetch Accounts",
  });
  return response;
};


export const FetchAccountsSummary = async () => {
    
  let response = await CustomFetch(endpoints.accounts_summary, {
    method: "GET",
    token: TokenManager.getAccessToken()!,
    // bodyReq: data,
    callerName: "Fetch Accounts Summary",
  });
  return response;
};

export const AddAccount = async (data:any) => {
    
  let response = await CustomFetch(endpoints.accounts, {
    method: "POST",
    token: TokenManager.getAccessToken()!,
    bodyReq: data,
    callerName: "Add Account",
  });
  return response;
};