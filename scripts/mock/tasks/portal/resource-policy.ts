import { fakerZH_CN as faker } from "@faker-js/faker";

import { listCharacters } from "@haivivi/pal-sdk-ts-fetch";
import {
  listDeviceMfrs,
  listDeviceSellers,
  listDeviceSeries,
  listProducts,
  listReseller,
  listDeviceGenRecords,
} from "@haivivi/pms-sdk-ts-fetch";
import {
  createResourcePolicy,
  CreateResourcePolicyDto,
  listPartner,
  ResourcePolicyResourceType,
  ResourcePolicyScopeLevel,
} from "@haivivi/portal-sdk-ts-fetch";

const resourcePolicyScopeLevelUiList = [{ value: "PARTNER", text: "合作伙伴" }];

const toResourcePolicyScopeLevelText = (scopeLevel: ResourcePolicyScopeLevel) =>
  resourcePolicyScopeLevelUiList.find((item) => item.value === scopeLevel)
    ?.text;

const resourcePolicyResourceTypeUiList = [
  { value: "DEVICE_SERIES", text: "设备系列" },
  { value: "PRODUCT", text: "产品" },
  { value: "RESELLER", text: "经销商" },
  { value: "CHARACTER", text: "角色" },
  { value: "DEVICE_SELLER", text: "销售渠道" },
  { value: "DEVICE_MFR", text: "制造商" },
  { value: "DEVICE_GEN_RECORD", text: "生产批次" },
];

const toResourcePolicyResourceTypeText = (
  resourceType: ResourcePolicyResourceType,
) =>
  resourcePolicyResourceTypeUiList.find((item) => item.value === resourceType)
    ?.text;

export const cookResourcePolicy = async (count: number = 100) => {
  const characters = (await listCharacters({ query: { _limit: 100 } })).data;
  const deviceSeries = (await listDeviceSeries({ query: { _limit: 100 } }))
    .data;
  const resellers = (await listReseller({ query: { _limit: 100 } })).data;
  const products = (await listProducts({ query: { _limit: 100 } })).data;
  const deviceSellers = (await listDeviceSellers({ query: { _limit: 100 } }))
    .data;
  const deviceMfrs = (await listDeviceMfrs({ query: { _limit: 100 } })).data;
  const { data: partners } = await listPartner({
    query: { _limit: 100 },
  });
  const deviceGenRecords = (
    await listDeviceGenRecords({ query: { _limit: 100 } })
  ).data;

  const uniqueKeys = new Set<string>();
  const resourcePolicyDtos: CreateResourcePolicyDto[] = [];
  const MAX_ATTEMPTS = count * 10;
  let attempts = 0;

  while (resourcePolicyDtos.length < count && attempts < MAX_ATTEMPTS) {
    attempts++;

    let resource: string | undefined;
    const resourceType: ResourcePolicyResourceType = faker.helpers.arrayElement(
      [
        "DEVICE_SERIES",
        "PRODUCT",
        "RESELLER",
        "CHARACTER",
        "DEVICE_SELLER",
        "DEVICE_MFR",
        "DEVICE_GEN_RECORD",
      ],
    );
    if (resourceType === "CHARACTER") {
      resource = faker.helpers.arrayElement(characters).id;
    } else if (resourceType === "DEVICE_SERIES") {
      resource = faker.helpers.arrayElement(deviceSeries).id;
    } else if (resourceType === "PRODUCT") {
      resource = faker.helpers.arrayElement(products).id;
    } else if (resourceType === "RESELLER") {
      resource = faker.helpers.arrayElement(resellers).id;
    } else if (resourceType === "DEVICE_SELLER") {
      resource = faker.helpers.arrayElement(deviceSellers).id;
    } else if (resourceType === "DEVICE_MFR") {
      resource = faker.helpers.arrayElement(deviceMfrs).id;
    } else if (resourceType === "DEVICE_GEN_RECORD") {
      resource = faker.helpers.arrayElement(deviceGenRecords).id;
    }

    let scope: string | undefined;
    const scopeLevel: ResourcePolicyScopeLevel = faker.helpers.arrayElement([
      "PARTNER",
    ]);
    if (scopeLevel === "PARTNER") {
      scope = faker.helpers.arrayElement(partners).id;
    }

    if (!resource || !scope) continue;

    const key = `${resource}-${resourceType}-${scopeLevel}-${scope}`;
    if (uniqueKeys.has(key)) continue;

    uniqueKeys.add(key);

    const scopeLevelText = toResourcePolicyScopeLevelText(scopeLevel);
    const resourceTypeText = toResourcePolicyResourceTypeText(resourceType);

    resourcePolicyDtos.push({
      displayName: `${scopeLevelText}${scope}的${resourceTypeText}${resource}的访问策略`,
      resource,
      resourceType,
      scopeLevel,
      scope,
      displayOrder: resourcePolicyDtos.length,
    });
  }

  if (resourcePolicyDtos.length < count) {
    console.warn(
      `⚠️ 仅生成了 ${resourcePolicyDtos.length} 个唯一访问策略，目标是 ${count}`,
    );
  }

  await Promise.all(
    resourcePolicyDtos.map(async (item) => {
      try {
        return await createResourcePolicy({
          body: {
            ...item,
          },
        });
      } catch (error) {
        // Ignore duplicate errors, log others
        if (error instanceof Error && !error.message.includes("duplicate")) {
          console.error(`Failed to create resource policy: ${error.message}`);
        }
      }
    }),
  );
};
