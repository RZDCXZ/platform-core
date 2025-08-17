import { createPartner, CreatePartnerDto } from "@haivivi/portal-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookPartner = async (count = 30) => {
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
  ];
  const randomPartner: CreatePartnerDto[] = [
    {
      name: "合作伙伴-haivivi",
      loginNsKey: "haivivi.cn",
      loginEmailDomain: "haivivi.cn",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-amber",
      loginNsKey: "amber",
      loginEmailDomain: "amber.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-tylor",
      loginNsKey: "tylor",
      loginEmailDomain: "tylor.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-ashods",
      loginNsKey: "ashods",
      loginEmailDomain: "ashods.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-why",
      loginNsKey: "why",
      loginEmailDomain: "why.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-zhaohong",
      loginNsKey: "zhaohong",
      loginEmailDomain: "zhaohong.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-kikyoo33",
      loginNsKey: "kikyoo33",
      loginEmailDomain: "kikyoo33.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-johnyin415",
      loginNsKey: "johnyin415",
      loginEmailDomain: "johnyin415.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-helloworldhc",
      loginNsKey: "helloworldhc",
      loginEmailDomain: "helloworldhc.com",
      acl: {
        roles,
      },
    },
    {
      name: "合作伙伴-zixu",
      loginNsKey: "zixu",
      loginEmailDomain: "zixu.com",
      acl: {
        roles,
      },
    },
  ];

  await Promise.all(
    randomPartner.map((item) =>
      limit(async () => {
        await createPartner({ body: item });
      }),
    ),
  );
};
