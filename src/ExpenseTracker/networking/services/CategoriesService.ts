import CustomFetch from "../CustomFetch";
import { endpoints } from "../endpoints";



export const FetchCategories = async () => {
    
  let response = await CustomFetch(endpoints.categories, {
    method: "GET",

    // bodyReq: data,
    callerName: "Fetch Categories",
  });
  return response;
};




export const AddCategory = async (data:any) => {
    
  let response = await CustomFetch(endpoints.categories, {
    method: "POST",
    bodyReq: data,
    callerName: "Add Category",
  });
  return response;
};