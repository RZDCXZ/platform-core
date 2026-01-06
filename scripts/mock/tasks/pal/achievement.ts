import {
  createAchievement,
  CreateAchievementDto,
  listAchievementType,
} from "@haivivi/pal-sdk-ts-fetch";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookAchievements = async () => {
  const achievementTypesResp = await listAchievementType({
    query: { _limit: 1000 },
  });
  const achievementTypes = achievementTypesResp.data;
  const achievements: CreateAchievementDto[] = [
    {
      name: "累计对话 12 min",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/journey/12/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/journey/12/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "BubblePal Journey",
      )!.id,
    },
    {
      name: "累计对话 30 min",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/journey/30/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/journey/30/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "BubblePal Journey",
      )!.id,
    },
    {
      name: "累计对话 60 min",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/journey/60/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/journey/60/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "BubblePal Journey",
      )!.id,
    },
    {
      name: "Fruit Lover",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/food/apple/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/food/apple/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "Food Kingdom",
      )!.id,
    },
    {
      name: "Durian Maniac",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/food/pineapple/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/food/pineapple/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "Food Kingdom",
      )!.id,
    },
    {
      name: "Carbohydrate Expert",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/food/bread/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/food/bread/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "Food Kingdom",
      )!.id,
    },
    {
      name: "Little Doctor",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/career/docter/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/career/docter/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "Career Imagination",
      )!.id,
    },
    {
      name: "Little Fireman",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/career/fireman/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/career/fireman/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "Career Imagination",
      )!.id,
    },
    {
      name: "Little Policeman",
      matchingPrompt: " ",
      summary: " ",
      detail: " ",
      badge:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/career/police/active.png",
      badgeInactive:
        "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/badge/career/police/inactive.png",
      achievementTypeId: achievementTypes.find(
        (item) => item.name === "Career Imagination",
      )!.id,
    },
  ];

  await Promise.all(
    achievements.map((item) =>
      limit(async () =>
        safeCreate(() =>
          createAchievement({
            body: item,
          }),
        ),
      ),
    ),
  );
};
