import { faker } from "@faker-js/faker";
import {
  createNamespace,
  CreateNamespaceDto,
} from "@haivivi/auth-sdk-ts-fetch";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";

export const cookNamespaces = async () => {
  const namespaces: CreateNamespaceDto[] = [
    {
      name: "Haivivi 根域名",
      key: settings.root.ns,
      registerDefaultRoles: ["biz:user"],
    },
    {
      name: "国内 bubblepal c 端用户",
      key: settings.bubblepal.ns,
      desc: faker.lorem.paragraph(3),
      registerDefaultRoles: ["biz:user", "biz:bubblepal-user"],
    },
    {
      name: "Haivivi 公司员工",
      key: "corp",
      parent: settings.root.ns,
    },
    {
      name: "人事部",
      key: "hr-dept",
      parent: settings.corp.ns,
    },
    {
      name: "IT 部",
      key: "it-dept",
      parent: settings.corp.ns,
    },
    {
      name: "市场部",
      key: "market-dept",
      parent: settings.corp.ns,
    },
    {
      name: "行政部",
      key: "administration-dept",
      parent: settings.corp.ns,
    },
    {
      name: "大中华区",
      key: "china",
      parent: settings.bubblepal.ns,
    },
    {
      name: "华北区",
      key: "north-cn",
      parent: `${settings.bubblepal.ns}/china`,
    },
    {
      name: "华南区",
      key: "south-cn",
      parent: `${settings.bubblepal.ns}/china`,
    },
    {
      name: "华中区",
      key: "central-cn",
      parent: `${settings.bubblepal.ns}/china`,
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
      name: "johnyin415",
      key: "johnyin415",
    },
    {
      name: "orenna",
      key: "orenna",
    },
    {
      name: "yxr",
      key: "yxr",
    },
  ];

  for (let index = 0; index < namespaces.length; index++) {
    await safeCreate(() =>
      createNamespace({
        body: namespaces[index]!,
      }),
    );
  }
};
