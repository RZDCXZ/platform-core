import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createAchievementProgress,
  CreateAchievementProgressDto,
  listAchievements,
  listVirtualDevices,
} from "@haivivi/pal-sdk-ts-fetch";

import { includes, range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
import { getUsersWithToken } from "../index";
const limit = pLimit(settings.concurrency);

export const cookAchievementProgress = async (count: number = 100) => {
  const virtualDevicesResp = await listVirtualDevices({
    query: { _limit: 1000 },
  });
  const virtualDevices = virtualDevicesResp.data;

  const achievementsResp = await listAchievements({
    query: { _limit: 1000 },
  });
  const achievements = achievementsResp.data;

  const users = await getUsersWithToken();
  let arr: string[] = [];
  const progress: { dto: CreateAchievementProgressDto; userId: string }[] =
    range(count).map(() => {
      let achievement = faker.helpers.arrayElement(achievements);
      let virtualDevice = faker.helpers.arrayElement(virtualDevices);

      while (includes(arr, `${achievement.id}-${virtualDevice.id}`)) {
        achievement = faker.helpers.arrayElement(achievements);
        virtualDevice = faker.helpers.arrayElement(virtualDevices);
      }
      arr.push(`${achievement.id}-${virtualDevice.id}`);

      const user = faker.helpers.arrayElement(users);
      const val =
        Math.random() > 0.8 ? 100 : faker.number.int({ min: 0, max: 100 });

      return {
        dto: {
          achievementTypeId: achievement.achievementType.id,
          achievementId: achievement.id,
          virtualDeviceId: virtualDevice.id,
          uid: user.id,
          progress: val,
          status: val === 100 ? "FINISHED" : "UNFINISHED",
        },
        userId: user.id,
      };
    });

  await Promise.all(
    progress.map((progress) =>
      limit(async () => {
        const { dto } = progress;
        setTimeout(
          () => {
            safeCreate(() =>
              createAchievementProgress({
                body: dto,
              }),
            );
          },
          faker.number.int({ min: 1000, max: 5000 }),
        );
      }),
    ),
  );
};
