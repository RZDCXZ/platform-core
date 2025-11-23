import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createAccessPolicy,
  CreateAccessPolicyDto,
  listAlbums,
  listAudioTracks,
  listCharacters,
  listChatTopics,
  listPodcasts,
  listVirtualDevices,
  listVoices,
} from "@haivivi/pal-sdk-ts-fetch";

import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import { listNamespaces } from "@haivivi/auth-sdk-ts-fetch";
import { listDeviceSeries } from "@haivivi/pms-sdk-ts-fetch";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
const limit = pLimit(settings.concurrency);
enum ResourceType {
  CHARACTER = "CHARACTER",
  VOICE = "VOICE",
  CHAT_TOPIC = "CHAT_TOPIC",
  CHARACTER_FIGURINE = "CHARACTER_FIGURINE",
  PODCAST = "PODCAST",
  AUDIO_TRACK = "AUDIO_TRACK",
  ALBUM = "ALBUM",
}

enum ScopeLevel {
  USER_SCOPE = "USER_SCOPE",
  USER = "USER",
  VIRTUAL_DEVICE = "VIRTUAL_DEVICE",
  DEVICE_SERIES_CODE = "DEVICE_SERIES_CODE",
  DEVICE = "DEVICE",
  CHARACTER = "CHARACTER",
  ALBUM = "ALBUM",
}

const accessPolicyScopeLevelUiList = [
  { value: ScopeLevel.USER, text: "用户" },
  { value: ScopeLevel.USER_SCOPE, text: "User Scope" },
  { value: ScopeLevel.DEVICE_SERIES_CODE, text: "设备系列" },
  { value: ScopeLevel.VIRTUAL_DEVICE, text: "虚拟设备" },
  { value: ScopeLevel.DEVICE, text: "设备" },
  { value: ScopeLevel.CHARACTER, text: "角色" },
  { value: ScopeLevel.ALBUM, text: "专辑" },
];

const toAccessPolicyScopeLevelText = (scopeLevel: ScopeLevel) =>
  accessPolicyScopeLevelUiList.find((item) => item.value === scopeLevel)?.text;

const accessPolicyResourceTypeUiList = [
  { value: ResourceType.VOICE, text: "声音" },
  { value: ResourceType.CHARACTER, text: "角色" },
  { value: ResourceType.CHAT_TOPIC, text: "聊天主题" },
  { value: ResourceType.CHARACTER_FIGURINE, text: "小塑像角色" },
  { value: ResourceType.PODCAST, text: "播客" },
  { value: ResourceType.AUDIO_TRACK, text: "歌曲" },
  { value: ResourceType.ALBUM, text: "专辑" },
];

const toAccessPolicyResourceTypeText = (resourceType: ResourceType) =>
  accessPolicyResourceTypeUiList.find((item) => item.value === resourceType)
    ?.text;

export const cookAccessPolicy = async (count: number = 100) => {
  const users = await getUsersWithToken();
  const charactors = (await listCharacters({ query: { _limit: 100 } })).data;
  const voices = (await listVoices({ query: { _limit: 100 } })).data;
  const namespaces = (await listNamespaces({ query: { _limit: 100 } })).data;
  const virtualDevices = (await listVirtualDevices({ query: { _limit: 100 } }))
    .data;
  const deviceSeries = (await listDeviceSeries({ query: { _limit: 100 } }))
    .data;
  const gears = (
    await listProjectGears({
      path: { projectSearchCriteria: `key:${settings.pal.project.key}` },
      query: {
        _limit: 100,
      },
    })
  ).data;
  const chatTopics = (await listChatTopics({ query: { _limit: 100 } })).data;
  const podcasts = (await listPodcasts({ query: { _limit: 100 } })).data;
  const audioTracks = (await listAudioTracks({ query: { _limit: 100 } })).data;
  const albums = (await listAlbums({ query: { _limit: 100 } })).data;

  const uniqueKeys = new Set<string>();
  const accessPolicyDtos: CreateAccessPolicyDto[] = [];
  const MAX_ATTEMPTS = count * 10;
  let attempts = 0;

  while (accessPolicyDtos.length < count && attempts < MAX_ATTEMPTS) {
    attempts++;

    const user = faker.helpers.arrayElement(users);

    let resource: string | undefined;
    const resourceType = faker.helpers.arrayElement(
      Object.values(ResourceType),
    );
    if (
      resourceType === ResourceType.CHARACTER ||
      resourceType === ResourceType.CHARACTER_FIGURINE
    ) {
      resource = faker.helpers.arrayElement(charactors).id;
    } else if (resourceType === ResourceType.VOICE) {
      resource = faker.helpers.arrayElement(voices).id;
    } else if (resourceType === ResourceType.CHAT_TOPIC) {
      resource = faker.helpers.arrayElement(chatTopics).id;
    } else if (resourceType === ResourceType.PODCAST) {
      resource = faker.helpers.arrayElement(podcasts).id;
    } else if (resourceType === ResourceType.AUDIO_TRACK) {
      resource = faker.helpers.arrayElement(audioTracks).id;
    } else if (resourceType === ResourceType.ALBUM) {
      resource = faker.helpers.arrayElement(albums).id;
    }

    let scope: string | undefined;
    const scopeLevel = faker.helpers.arrayElement(Object.values(ScopeLevel));
    if (scopeLevel === ScopeLevel.USER_SCOPE) {
      const filteredNamespaces = namespaces.filter(
        (item) => item.isScope === true,
      );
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
    } else if (scopeLevel === ScopeLevel.ALBUM) {
      scope = faker.helpers.arrayElement(albums).id;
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
    console.warn(
      `⚠️ 仅生成了 ${accessPolicyDtos.length} 个唯一访问策略，目标是 ${count}`,
    );
  }

  await Promise.all(
    accessPolicyDtos.map((item) =>
      limit(async () => {
        try {
          await createAccessPolicy({
            body: item,
          });
        } catch (error) {
          // Ignore duplicate errors, log others
          if (error instanceof Error && !error.message.includes("duplicate")) {
            console.error(`Failed to create access policy: ${error.message}`);
          }
        }
      }),
    ),
  );
};
