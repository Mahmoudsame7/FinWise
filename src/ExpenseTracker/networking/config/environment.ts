export const environment = "dev";
const ENV = {
  dev: {
    BASE_URL: "http://localhost:3000/",
  },
};

function getEnvVars() {
  // if (__DEV__) return ENV.dev;
  if (environment == "dev") return ENV.dev;

}

export default getEnvVars()