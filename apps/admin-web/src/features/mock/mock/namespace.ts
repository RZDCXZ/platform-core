import { faker } from "@faker-js/faker";
import { CreateNamespaceDto } from "@haivivi/auth-sdk-ts";

import { BUBBLEPAL_NS, CORP_NS, ROOT_NS } from "src/config";
import { auth } from "src/services";

export const cookNamespaces = async () => {
  const namespaces: CreateNamespaceDto[] = [
    {
      name: "国内 bubblepal c 端用户",
      key: BUBBLEPAL_NS,
      desc: faker.lorem.paragraph(3),
      registerDefaultRoles: ["biz:user", "biz:bubblepal-user"],
    },
    {
      name: "Haivivi 公司员工",
      key: "corp",
      parent: ROOT_NS,
    },
    {
      name: "人事部",
      key: "hr-dept",
      parent: CORP_NS,
    },
    {
      name: "IT 部",
      key: "it-dept",
      parent: CORP_NS,
    },
    {
      name: "市场部",
      key: "market-dept",
      parent: CORP_NS,
    },
    {
      name: "行政部",
      key: "administration-dept",
      parent: CORP_NS,
    },
    {
      name: "大中华区",
      key: "china",
      parent: BUBBLEPAL_NS,
    },
    {
      name: "华北区",
      key: "north-cn",
      parent: `${BUBBLEPAL_NS}/china`,
    },
    {
      name: "华南区",
      key: "south-cn",
      parent: `${BUBBLEPAL_NS}/china`,
    },
    {
      name: "华中区",
      key: "central-cn",
      parent: `${BUBBLEPAL_NS}/china`,
    },
    {
      name: "amber",
      key: "amber",
    },
    {
      name: "tylor",
      key: "tylor",
    },
    {
      name: "ashods",
      key: "ashods",
    },
    {
      name: "why",
      key: "why",
    },
    {
      name: "zhaohong",
      key: "zhaohong",
    },
    {
      name: "kikyoo33",
      key: "kikyoo33",
    },
    {
      name: "johnyin415",
      key: "johnyin415",
    },
    {
      name: "helloworldhc",
      key: "helloworldhc",
    },
    {
      name: "zixu",
      key: "zixu",
    },
  ];

  for (let index = 0; index < namespaces.length; index++) {
    await auth.createNamespace({
      body: namespaces[index],
    });
  }
};
