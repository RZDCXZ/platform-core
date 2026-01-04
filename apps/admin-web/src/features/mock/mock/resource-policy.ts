import { fakerZH_CN as faker } from "@faker-js/faker";

import { listPartners } from "src/features/partner";
import {
  createResourcePolicy,
  CreateResourcePolicyDto,
  ResourcePolicyResourceType,
  ResourcePolicyScopeLevel,
  toResourcePolicyResourceTypeText,
  toResourcePolicyScopeLevelText,
} from "src/features/resource-policy";
import { pal, pms } from "src/services";

export const cookResourcePolicy = async (count: number = 30) => {
  const characters = (await pal.listCharacters({ _limit: 100 })).data;
  const deviceSeries = (await pms.listDeviceSeries({ _limit: 100 })).data;
  const resellers = (await pms.listReseller({ _limit: 100 })).data;
  const products = (await pms.listProducts({ _limit: 100 })).data;
  const deviceSellers = (await pms.listDeviceSellers({ _limit: 100 })).data;
  const deviceMfrs = (await pms.listDeviceMfrs({ _limit: 100 })).data;
  const { result: partners } = await listPartners({ limit: 100 });

  const uniqueKeys = new Set<string>();
  const resourcePolicyDtos: CreateResourcePolicyDto[] = [];
  const MAX_ATTEMPTS = count * 10;
  let attempts = 0;

  while (resourcePolicyDtos.length < count && attempts < MAX_ATTEMPTS) {
    attempts++;

    let resource: string | undefined;
    const resourceType: ResourcePolicyResourceType = faker.helpers.arrayElement([
      "DEVICE_SERIES",
      "PRODUCT",
      "RESELLER",
      "CHARACTER",
      "DEVICE_SELLER",
      "DEVICE_MFR",
    ]);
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
    }

    let scope: string | undefined;
    const scopeLevel: ResourcePolicyScopeLevel = faker.helpers.arrayElement(["PARTNER"]);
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
    console.warn(`⚠️ 仅生成了 ${resourcePolicyDtos.length} 个唯一访问策略，目标是 ${count}`);
  }

  await Promise.all(
    resourcePolicyDtos.map(async (item) => {
      try {
        return await createResourcePolicy({
          ...item,
        });
      } catch (error) {
        // Ignore duplicate errors, log others
        if (error instanceof Error && !error.message.includes("duplicate")) {
          console.error(`Failed to create resource policy: ${error.message}`);
        }
      }
    })
  );
};
