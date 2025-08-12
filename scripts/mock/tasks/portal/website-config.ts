import { faker } from "@faker-js/faker";
import {
  PortalApp,
  upsertPortalAd,
  upsertPortalAppList,
} from "@haivivi/portal-sdk-ts-fetch";

export const cookPortalWebsiteConfig = async () => {
  const appList: PortalApp[] = [
    {
      icon: faker.image.avatar(),
      name: "Portal 配置",
      notes: "Portal Website Configture",
      appId: "com.haivivi.portal_website_config",
      appPermId: "hvv.pwc",
      runParams: "/portal-website-config/base-info",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "企业档案",
      notes: "Partner Profile",
      appId: "com.haivivi.partner_profile",
      appPermId: "hvv.pp",
      runParams: "/partner-profile/info",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "合作伙伴管理",
      notes: "Partner Manager",
      appId: "com.haivivi.partner_manager",
      appPermId: "hvv.pm",
      runParams: "/partners",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "库存管理",
      notes: "Stock Manager",
      appId: "com.haivivi.stock_manager",
      appPermId: "hvv.sm",
      runParams: "/stock/stats",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "SN 查询",
      notes: "SN Lookup",
      appId: "com.haivivi.sn_lookup",
      appPermId: "hvv.sl",
      runParams: "/sn-lookup/sn",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "资源库管理",
      notes: "Resource Manager",
      appId: "com.haivivi.resource_manager",
      appPermId: "hvv.rm",
      runParams: "/resources",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "企业访问权限管理",
      notes: "Digital Contents Partner Access Management",
      appId: "com.haivivi.digital_contents_partner_access_management",
      appPermId: "hvv.dcpam",
      runParams: "/dcpam/partners",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "数字内容企业自管理",
      notes: "Digital Contents  Partner Self-management",
      appId: "com.haivivi.digital_contents_partner_selfmanagement",
      appPermId: "hvv.dcps",
      runParams: "/dcps/series",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "数字内容编辑",
      notes: "Digital Contents Editing",
      appId: "com.haivivi.digital_contents_editing",
      appPermId: "hvv.dce",
      runParams: "/dce/character",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "角色数字内容配置",
      notes: "Character Digital Contents Configture",
      appId: "com.haivivi.character_digital_contents_configture",
      appPermId: "hvv.cdcc",
      runParams: "/cdcc/character",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "产品管理",
      notes: "Product",
      appId: "com.haivivi.dsppm",
      appPermId: "hvv.dsppm",
      runParams: "/dsppm/product",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "数字内容评审",
      notes: "Digital Content Draft",
      appId: "com.haivivi.digital_contents_assessment",
      appPermId: "hvv.dca",
      runParams: "/dca/pending-review",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "设备入网管理",
      notes: "Device License Management",
      appId: "com.haivivi.device_license_management",
      appPermId: "hvv.plms",
      runParams: "/dlm/license",
      showInList: true,
    },
    {
      icon: faker.image.avatar(),
      name: "资源访问策略配置",
      notes: "Resource Policy Config",
      appId: "com.haivivi.resource_policy_config",
      appPermId: "hvv.rpc",
      runParams: "/rpc/resource-policy",
      showInList: true,
    },
  ];

  await upsertPortalAppList({
    body: { items: appList },
  });

  await upsertPortalAd({
    body: {
      images: [
        faker.image.url(),
        faker.image.url(),
        faker.image.url(),
        faker.image.url(),
        faker.image.url(),
        faker.image.url(),
      ],
    },
  });
};
