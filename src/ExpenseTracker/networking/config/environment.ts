export const environment = "dev";
const ENV = {
  dev: {
    // BASE_URL: "https://finwise-backend-seven.vercel.app/" ,   //"http://192.168.2.100:3000/", 
    BASE_URL:"http://localhost:3000/"
    // BASE_URL: "http://192.168.2.105:3000/",
  },
};

function getEnvVars() {
  // if (__DEV__) return ENV.dev;
  if (environment == "dev") return ENV.dev;

}

export default getEnvVars()