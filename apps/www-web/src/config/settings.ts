import { env } from "@repo/ts-utils/env/nextjs";

export const settings = env({
  prefix: "",
  pms: {
    endpoint: "http://localhost:9530",
  },
  pal: {
    endpoint: "http://localhost:9529",
  },
  auth: {
    endpoint: "http://localhost:9527",
  },
  palapp: {
    endpoint: "http://localhost:9534",
  },
  scope: "bubblepal.haivivi.cn",
  static: {
    endpoint: "https://static.haivivi.cn",
  },
  wechat: "https://work.weixin.qq.com/ca/cawcde3a2a1fe6e1ac",
});
