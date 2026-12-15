import CustomFetch from "../CustomFetch";
import { endpoints } from "../endpoints";

export const Login = async (credentials:any) => {
    console.log(credentials)
  let response = await CustomFetch(endpoints.login, {
    method: "POST",
    bodyReq: credentials,
    callerName: "Login",
  });
  return response;
};

export const Register = async (data:any) => {
    
  let response = await CustomFetch(endpoints.users, {
    method: "POST",
    bodyReq: data,
    callerName: "Register",
  });
  return response;
};

export const UpdateProfile = async (userId:string,data:any) => {
    
  let response = await CustomFetch(endpoints.users+`/${userId}`, {
    method: "Patch",
    bodyReq: data,
    callerName: "Update Profile",
  });
  return response;
};

export const ChangePassword = async (userId: string, data: { currentPassword: string; newPassword: string }): Promise<any> => {
  let response = await CustomFetch(endpoints.changePassword+`/${userId}`, {
    method: "PATCH",
    bodyReq: data as any,
    callerName: "Change Password",
  });
  return response;
};

export const RefreshToken = async (data:any) => {
    
  let response = await CustomFetch(endpoints.refresh_token, {
    method: "POST",
    bodyReq: data,
    callerName: "Refresh Token",
  });
  return response;
};