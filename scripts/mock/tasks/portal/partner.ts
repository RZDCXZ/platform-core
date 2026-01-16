import { createPartner, CreatePartnerDto } from "@haivivi/portal-sdk-ts-fetch";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookPartner = async (count: number = 100) => {
  const roles = [
    "pt:hvv.pwc:admin",
    "pt:hvv.pm:admin",
    "pt:hvv.pp:admin",
    "pt:hvv.rm:admin",
    "pt:hvv.sm:admin",
    "pt:hvv.sl:admin",
    "pt:hvv.dcpam:admin",
    "pt:hvv.dcps:admin",
    "pt:hvv.dce:admin",
    "pt:hvv.cdcc:admin",
    "pt:hvv.dsppm:admin",
    "pt:hvv.dca:admin",
    "pt:hvv.dlm:admin",
    "pt:hvv.rpc:admin",
    "pt:hvv.mpm:admin",
    "pt:hvv.owc:admin",
    "pt:hvv.mm:admin",
    "pt:hvv.cpb:admin",
    "pt:hvv.apc:admin",
    "pt:hvv.bm:admin",
    "pt:hvv.cf:admin",
    "pt:hvv.rcm:admin",
    "pt:hvv.am:admin",
    "pt:hvv.ach:admin",
    "pt:hvv.fm:admin",
  ];
  const randomPartner: CreatePartnerDto[] = [
    {
      name: "合作伙伴-haivivi",
      loginNsKey: "haivivi.cn",
      loginEmailDomain: "haivivi.cn",
      acl: {
        roles,
        namespaces: ["haivivi.cn"],
      },
    },
    {
      name: "合作伙伴-amber",
      loginNsKey: "amber",
      loginEmailDomain: "amber.com",
      acl: {
        roles,
        namespaces: ["amber"],
      },
    },
    {
      name: "合作伙伴-tylor",
      loginNsKey: "tylor",
      loginEmailDomain: "tylor.com",
      acl: {
        roles,
        namespaces: ["tylor"],
      },
    },
    {
      name: "合作伙伴-ashods",
      loginNsKey: "ashods",
      loginEmailDomain: "ashods.com",
      acl: {
        roles,
        namespaces: ["ashods"],
      },
    },
    {
      name: "合作伙伴-why",
      loginNsKey: "why",
      loginEmailDomain: "why.com",
      acl: {
        roles,
        namespaces: ["why"],
      },
    },
    {
      name: "合作伙伴-zhaohong",
      loginNsKey: "zhaohong",
      loginEmailDomain: "zhaohong.com",
      acl: {
        roles,
        namespaces: ["zhaohong"],
      },
    },
    {
      name: "合作伙伴-johnyin415",
      loginNsKey: "johnyin415",
      loginEmailDomain: "johnyin415.com",
      acl: {
        roles,
        namespaces: ["johnyin415"],
      },
    },
    {
      name: "合作伙伴-orenna",
      loginNsKey: "orenna",
      loginEmailDomain: "orenna.com",
      acl: {
        roles,
        namespaces: ["orenna"],
      },
    },
    {
      name: "合作伙伴-yxr",
      loginNsKey: "yxr",
      loginEmailDomain: "yxr.com",
      acl: {
        roles,
        namespaces: ["yxr"],
      },
    },
  ];

  await Promise.all(
    randomPartner.map((item) =>
      limit(async () => {
        await safeCreate(() => createPartner({ body: item }));
      }),
    ),
  );
};
