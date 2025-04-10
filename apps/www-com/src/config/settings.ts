import { env } from "./env";

export const settings = env({
  prefix: "",
  pms: {
    endpoint: "https://v13.uat.haivivi.com",
  },
  pal: {
    endpoint: "https://v13.uat.haivivi.com",
  },
  auth: {
    endpoint: "https://v13.uat.haivivi.com",
  },
  palapp: {
    endpoint: "https://v13.uat.haivivi.com",
  },
  scope: "bubblepal.haivivi.cn",
  static: {
    endpoint: "https://static.haivivi.com",
  },
});
