import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreateAccessPolicyDto, ResourceType, ScopeLevel } from '@haivivi/pal-sdk-ts';

import { PAL_PROJECT_KEY } from 'src/config';
import { toAccessPolicyResourceTypeText, toAccessPolicyScopeLevelText } from 'src/features/access-policy/crud';
import { aiot, auth, pal, pms } from 'src/services';

import { getUsersWithToken } from '..';

export const cookAccessPolicy = async (count: number = 30) => {
  const users = await getUsersWithToken();
  const charactors = (await pal.listCharacters({ _limit: 100 })).data;
  const voices = (await pal.listVoices({ _limit: 100 })).data;
  const namespaces = (await auth.listNamespaces({ _limit: 100 })).data;
  const virtualDevices = (await pal.listVirtualDevices({ _limit: 100 })).data;
  const deviceSeries = (await pms.listDeviceSeries({ _limit: 100 })).data;
  const gears = (await aiot.listProjectGears({ _limit: 100, projectSearchCriteria: `key:${PAL_PROJECT_KEY}` })).data;
  const chatTopics = (await pal.listChatTopics({ _limit: 100 })).data;

  const uniqueKeys = new Set<string>();
  const accessPolicyDtos: CreateAccessPolicyDto[] = [];
  const MAX_ATTEMPTS = count * 10;
  let attempts = 0;

  while (accessPolicyDtos.length < count && attempts < MAX_ATTEMPTS) {
    attempts++;

    const user = faker.helpers.arrayElement(users);

    let resource: string | undefined;
    const resourceType = faker.helpers.arrayElement(Object.values(ResourceType));
    if (resourceType === ResourceType.CHARACTER || resourceType === ResourceType.CHARACTER_FIGURINE) {
      resource = faker.helpers.arrayElement(charactors).id;
    } else if (resourceType === ResourceType.VOICE) {
      resource = faker.helpers.arrayElement(voices).id;
    } else if (resourceType === ResourceType.CHAT_TOPIC) {
      resource = faker.helpers.arrayElement(chatTopics).id;
    }

    let scope: string | undefined;
    const scopeLevel = faker.helpers.arrayElement(Object.values(ScopeLevel));
    if (scopeLevel === ScopeLevel.USER_SCOPE) {
      const filteredNamespaces = namespaces.filter((item) => item.isScope === true);
      if (filteredNamespaces.length === 0) continue;
      scope = faker.helpers.arrayElement(filteredNamespaces).key;
    } else if (scopeLevel === ScopeLevel.VIRTUAL_DEVICE) {
      scope = faker.helpers.arrayElement(virtualDevices).id;
    } else if (scopeLevel === ScopeLevel.DEVICE_SERIES_CODE) {
      scope = faker.helpers.arrayElement(deviceSeries).seriesNo?.toString();
    } else if (scopeLevel === ScopeLevel.DEVICE) {
      scope = faker.helpers.arrayElement(gears).id;
    } else if (scopeLevel === ScopeLevel.USER) {
      scope = user.id;
    } else if (scopeLevel === ScopeLevel.CHARACTER) {
      scope = faker.helpers.arrayElement(charactors).id;
    }

    if (!resource || !scope) continue;

    const key = `${resource}-${resourceType}-${scopeLevel}-${scope}`;
    if (uniqueKeys.has(key)) continue;

    uniqueKeys.add(key);

    const scopeLevelText = toAccessPolicyScopeLevelText(scopeLevel);
    const resourceTypeText = toAccessPolicyResourceTypeText(resourceType);

    accessPolicyDtos.push({
      displayName: `${scopeLevelText}${scope}的${resourceTypeText}${resource}的访问策略`,
      resource,
      resourceType,
      scopeLevel,
      scope,
      displayOrder: accessPolicyDtos.length,
    });
  }

  if (accessPolicyDtos.length < count) {
    console.warn(`⚠️ 仅生成了 ${accessPolicyDtos.length} 个唯一访问策略，目标是 ${count}`);
  }

  await Promise.all(
    accessPolicyDtos.map((item) =>
      pal.createAccessPolicy({
        body: item,
      })
    )
  );
};
