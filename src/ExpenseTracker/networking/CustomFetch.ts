import { TokenManager } from "./config/TokenManager";
import { endpoints } from "./endpoints";
import { RefreshToken } from "./services/AuthService";

let isRefreshing = false;

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {

  // The "Log SMS Expense" Shortcut (ios/.../TokenStore.swift) refreshes tokens natively and
  // saves them to the Keychain. Each refresh token works only once, so reload before refreshing
  // instead of trusting the copy in memory.
  await TokenManager.initialize();

  const refreshToken = TokenManager.getRefreshToken();

  if (!refreshToken) {
    return false;
  }

  try {

    let bodyReq = JSON.stringify({
              refreshToken: refreshToken
            })
      console.log("Request:", endpoints.refresh_token);
      console.log("Body:", JSON.stringify(bodyReq));
      console.log('method',"POST")
  

     const response = await fetch(endpoints.refresh_token, {
            method : "POST",
            body: bodyReq,
            headers: {
            "Content-Type": "application/json"
            }
        })
      
    let jsonResponse ;
     try {
        jsonResponse = await response.json();
    } catch (error) {
        throw new Error("Invalid server response");
    }

    if(response.ok){

        const {
          accessToken,
          refreshToken: newRefreshToken,
        } = jsonResponse


        await TokenManager.setTokens(
          accessToken,
          newRefreshToken
        );

        return true;
    }else{
      throw{
        
           ...jsonResponse
        
      }
    } 

  } catch (error) {

    console.log("REFRESH TOKEN FAILED:", error);

    await TokenManager.logout();

    return false;
  }
}


async function refreshTokenOnce(): Promise<boolean> {

  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;

  refreshPromise = refreshAccessToken();

  try {
    return await refreshPromise;
  } finally {
    isRefreshing = false;
    refreshPromise = null;
  }
}



export default async function CustomFetch(
    URL: string,
    {
        method = "GET",
        bodyReq = null,
        params = null,
        token = '',
        trackPerformance = true,
        callerName = "",
        responseHandler = null,
    }
) {
    if (!URL && !callerName) {
        throw new Error("Invalid request");
    }

    const finalURL = params ? `${URL}/${params}` : URL;

    const makeRequest = async (accessToken: string | null) => {
       console.log("Request:", finalURL);
        console.log("Body:", JSON.stringify(bodyReq));
        console.log('method',method)
        console.log('token',accessToken)
    return fetch(finalURL, {
      method,

      body: bodyReq
        ? JSON.stringify(bodyReq)
        : null,

      headers: {
        "Content-Type": "application/json",

        ...(accessToken
          ? {
              Authorization: `Bearer ${accessToken}`,
            }
          : {}),
      },
    });
    };

    let response;

    let accessToken = token || TokenManager.getAccessToken();


    try {
       
      
         response = await makeRequest(accessToken);
    } catch (error) {
        console.log("NETWORK ERROR:", error);
        throw error;
    }

    let jsonResponse;

    try {
        jsonResponse = await response.json();
    } catch (error) {
        throw new Error("Invalid server response");
    }

    console.log("Response:", jsonResponse);

     /*
    * Access token expired
    */
    if (jsonResponse.statusCode == 401 && URL !== endpoints.login) {

      console.log("401 - Access token expired");

      const refreshed = await refreshTokenOnce();

      console.log('refreshed',refreshed)
      /*
      * Refresh token expired/invalid
      */
      if (!refreshed) {

        throw {
          statusCode: 401,
          message: "Session expired",
        };
      }


      /*
      * Get newly generated access token
      */
      accessToken = TokenManager.getAccessToken();

      /*
      * Retry original request
      */
      try {
       
      
         response = await makeRequest(accessToken);
    } catch (error) {
        console.log("NETWORK ERROR:", error);
        throw error;
    }

    console.log(response)

    try {
        jsonResponse = await response.json();
    } catch (error) {
        throw new Error("Invalid server response");
    }
    }
    if (!response.ok) {
        throw {
           ...jsonResponse
        };
    }

    return jsonResponse;
}